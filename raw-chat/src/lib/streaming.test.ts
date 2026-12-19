import assert from "node:assert/strict";
import { mock, test } from "node:test";
import { createAnthropicTextStream } from "./anthropic-stream";
import { readSseEvents, encodeSseEvent } from "./sse";
import { sendMessage } from "./send-message";
import { extractTextDelta } from "./extract-text-delta";

async function collect<T>(source: AsyncIterable<T>): Promise<T[]> {
  const items: T[] = [];
  for await (const item of source) items.push(item);
  return items;
}

function bytesStream(chunks: Uint8Array[]) {
  return new ReadableStream<Uint8Array>({
    start(controller) {
      for (const chunk of chunks) controller.enqueue(chunk);
      controller.close();
    },
  });
}

function providerStream(events: unknown[]) {
  return bytesStream(events.map((event) => encodeSseEvent("message", event)));
}

test("SSE framing preserves split UTF-8, CRLF, comments, and multiline data", async () => {
  const bytes = new TextEncoder().encode(
    ': keepalive\r\nevent: text\r\ndata: {"text":\r\ndata: "বাংলা 🌱"}\r\n\r\nevent: done\ndata: {}\n\n',
  );
  const frames = await collect(readSseEvents(bytesStream(Array.from(bytes, (byte) => new Uint8Array([byte])))));
  assert.equal(frames.length, 2);
  assert.equal(frames[0].event, "text");
  assert.deepEqual(JSON.parse(frames[0].data), { text: "বাংলা 🌱" });
  assert.equal(frames[1].event, "done");
});

test("SSE framing discards an event without a terminating blank line", async () => {
  const frames = await collect(readSseEvents(bytesStream([
    new TextEncoder().encode('event: text\ndata: {"text":"incomplete"}\n'),
  ])));
  assert.deepEqual(frames, []);
});

test("bridge emits text and a completion event, and cleans up upstream", async () => {
  let aborted = false;
  const source = providerStream([
    { type: "message_start" },
    { type: "ping" },
    { type: "content_block_delta", delta: { type: "text_delta", text: "Hello " } },
    { type: "content_block_delta", delta: { type: "text_delta", text: "world" } },
    { type: "message_stop" },
  ]);
  const output = createAnthropicTextStream(source, {
    // Isolate transport behavior from the learner's extraction function.
    extractText: (event) => event.delta?.text ?? "",
    abort: () => { aborted = true; },
  });
  const events = await collect(readSseEvents(output));
  assert.deepEqual(events.map((event) => event.event), ["text", "text", "done"]);
  assert.deepEqual(events.slice(0, 2).map((event) => JSON.parse(event.data).text), ["Hello ", "world"]);
  assert.equal(aborted, true);
});

test("bridge sanitizes in-stream provider errors after partial text", async () => {
  const source = providerStream([
    { type: "content_block_delta", delta: { type: "text_delta", text: "Partial" } },
    { type: "error", error: { message: "sensitive-provider-detail" } },
  ]);
  const output = createAnthropicTextStream(source, {
    extractText: (event) => event.delta?.text ?? "", abort: () => {},
  });
  const events = await collect(readSseEvents(output));
  assert.deepEqual(events.map((event) => event.event), ["text", "error"]);
  assert.ok(!JSON.stringify(events).includes("sensitive-provider-detail"));
});

test("bridge reports abrupt EOF and does not claim success", async () => {
  const output = createAnthropicTextStream(providerStream([{ type: "ping" }]), {
    extractText: () => "", abort: () => {},
  });
  const events = await collect(readSseEvents(output));
  assert.deepEqual(events.map((event) => event.event), ["error"]);
});

test("thinking-only max_tokens termination reports the budget cause", async () => {
  let diagnostics: unknown;
  const output = createAnthropicTextStream(providerStream([
    { type: "content_block_delta", delta: { type: "thinking_delta", thinking: "not answer text" } },
    { type: "message_delta", delta: { stop_reason: "max_tokens" } },
    { type: "message_stop" },
  ]), {
    extractText: extractTextDelta,
    abort: () => {},
    onError: (details) => { diagnostics = details; },
  });
  const events = await collect(readSseEvents(output));
  assert.deepEqual(events.map((event) => event.event), ["error"]);
  assert.match(JSON.parse(events[0].data).error, /token limit.*before any answer text/);
  assert.ok(!events[0].data.includes("not answer text"));
  assert.deepEqual(diagnostics, { reason: "output_token_limit", stopReason: "max_tokens", hasText: false });
});

test("visible output ending at max_tokens completes with truncation metadata", async () => {
  const output = createAnthropicTextStream(providerStream([
    { type: "content_block_delta", delta: { type: "text_delta", text: "Partial answer" } },
    { type: "message_delta", delta: { stop_reason: "max_tokens" } },
    { type: "message_stop" },
  ]), { extractText: extractTextDelta, abort: () => {} });
  const events = await collect(readSseEvents(output));
  assert.deepEqual(events.map((event) => event.event), ["text", "done"]);
  assert.equal(JSON.parse(events[1].data).stopReason, "max_tokens");
});

test("route requests visible Haiku answers and completes the real extractor pipeline", async () => {
  const { POST } = await import("../app/api/chat/route");
  const originalKey = process.env.ANTHROPIC_API_KEY;
  const originalModel = process.env.ANTHROPIC_MODEL;
  process.env.ANTHROPIC_API_KEY = "test-key-only";
  process.env.ANTHROPIC_MODEL = "claude-haiku-5-5";
  const fetchMock = mock.method(globalThis, "fetch", async (_url: string | URL | Request, options?: RequestInit) => {
    const body = JSON.parse(options?.body as string);
    assert.equal(body.stream, true);
    assert.ok(body.max_tokens > 256);
    assert.deepEqual(body.thinking, { type: "disabled" });
    return new Response(providerStream([
      { type: "content_block_delta", delta: { type: "text_delta", text: "Hello" } },
      { type: "message_delta", delta: { stop_reason: "end_turn" } },
      { type: "message_stop" },
    ]), { headers: { "Content-Type": "text/event-stream" } });
  });
  try {
    const response = await POST(new Request("http://localhost/api/chat", {
      method: "POST", body: JSON.stringify({ message: "Hi" }),
    }));
    assert.equal(response.status, 200);
    assert.ok(response.headers.get("Content-Type")?.includes("text/event-stream"));
    assert.ok(response.body);
    const events = await collect(readSseEvents(response.body));
    assert.deepEqual(events.map((event) => event.event), ["text", "done"]);
  } finally {
    fetchMock.mock.restore();
    if (originalKey === undefined) delete process.env.ANTHROPIC_API_KEY;
    else process.env.ANTHROPIC_API_KEY = originalKey;
    if (originalModel === undefined) delete process.env.ANTHROPIC_MODEL;
    else process.env.ANTHROPIC_MODEL = originalModel;
  }
});

test("canceling the browser stream aborts and releases the provider", async () => {
  let closeSource: (() => void) | undefined;
  let aborted = false;
  let sourceCancelled = false;
  const source = new ReadableStream<Uint8Array>({
    start(controller) {
      controller.enqueue(encodeSseEvent("message", {
        type: "content_block_delta", delta: { text: "First" },
      }));
      closeSource = () => controller.close();
    },
    cancel() { sourceCancelled = true; },
  });
  const output = createAnthropicTextStream(source, {
    extractText: () => "First",
    abort: () => {
      if (!aborted) closeSource?.();
      aborted = true;
    },
  });
  const reader = output.getReader();
  await reader.read();
  await reader.cancel();
  await new Promise((resolve) => setTimeout(resolve, 0));
  assert.equal(aborted, true);
  assert.ok(sourceCancelled || !source.locked);
});

test("client preserves complete JSON response support", async () => {
  const fetchMock = mock.method(globalThis, "fetch", async (_url: string | URL | Request, options?: RequestInit) => {
    assert.equal(options?.method, "POST");
    assert.deepEqual(JSON.parse(options?.body as string), { message: "Hi" });
    return Response.json({ reply: "Hello" });
  });
  try {
    const updates: string[] = [];
    assert.deepEqual(await sendMessage("Hi", (text) => updates.push(text)), { reply: "Hello" });
    assert.deepEqual(updates, ["Hello"]);
  } finally { fetchMock.mock.restore(); }
});

test("client updates before the response finishes and joins text correctly", async () => {
  let controller!: ReadableStreamDefaultController<Uint8Array>;
  const source = new ReadableStream<Uint8Array>({ start(value) { controller = value; } });
  const fetchMock = mock.method(globalThis, "fetch", async () => new Response(source, {
    headers: { "Content-Type": "text/event-stream" },
  }));
  try {
    const updates: string[] = [];
    let firstUpdate!: () => void;
    const updated = new Promise<void>((resolve) => { firstUpdate = resolve; });
    const pending = sendMessage("Hi", (text) => { updates.push(text); firstUpdate(); });
    controller.enqueue(encodeSseEvent("text", { text: "Hello " }));
    await updated;
    assert.deepEqual(updates, ["Hello "]);
    controller.enqueue(encodeSseEvent("text", { text: "বাংলা" }));
    controller.enqueue(encodeSseEvent("done", {}));
    controller.close();
    assert.deepEqual(await pending, { reply: "Hello বাংলা" });
    assert.deepEqual(updates, ["Hello ", "Hello বাংলা"]);
  } finally { fetchMock.mock.restore(); }
});

test("client reports a stream error while retaining prior text updates", async () => {
  const fetchMock = mock.method(globalThis, "fetch", async () => new Response(bytesStream([
    encodeSseEvent("text", { text: "Partial" }),
    encodeSseEvent("error", { error: "Interrupted" }),
  ]), { headers: { "Content-Type": "text/event-stream" } }));
  try {
    const updates: string[] = [];
    await assert.rejects(sendMessage("Hi", (text) => updates.push(text)), /Interrupted/);
    assert.deepEqual(updates, ["Partial"]);
  } finally { fetchMock.mock.restore(); }
});

test("client treats EOF without done as an incomplete response", async () => {
  const fetchMock = mock.method(globalThis, "fetch", async () => new Response(bytesStream([
    encodeSseEvent("text", { text: "Partial" }),
  ]), { headers: { "Content-Type": "text/event-stream" } }));
  try {
    await assert.rejects(sendMessage("Hi"), /before the response was complete/);
  } finally { fetchMock.mock.restore(); }
});

test("client retains successful text and marks output-limit completion", async () => {
  const fetchMock = mock.method(globalThis, "fetch", async () => new Response(bytesStream([
    encodeSseEvent("text", { text: "Shortened answer" }),
    encodeSseEvent("done", { stopReason: "max_tokens" }),
  ]), { headers: { "Content-Type": "text/event-stream" } }));
  try {
    assert.deepEqual(await sendMessage("Hi"), { reply: "Shortened answer", truncated: true });
  } finally { fetchMock.mock.restore(); }
});
