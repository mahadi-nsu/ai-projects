export type SseEvent = { event: string; data: string };

// Transport plumbing: network chunks can split lines, events, and UTF-8 characters.
export async function* readSseEvents(
  source: ReadableStream<Uint8Array>,
): AsyncGenerator<SseEvent> {
  const reader = source.getReader();
  const decoder = new TextDecoder();
  let buffer = "";
  let eventName = "message";
  let dataLines: string[] = [];

  try {
    while (true) {
      const { value, done } = await reader.read();
      buffer += done ? decoder.decode() : decoder.decode(value, { stream: true });

      while (true) {
        const index = buffer.search(/[\r\n]/);
        if (index === -1) break;
        // A CRLF separator itself can be split across network reads.
        if (buffer[index] === "\r" && index === buffer.length - 1 && !done) break;

        const line = buffer.slice(0, index);
        const separatorLength = buffer[index] === "\r" && buffer[index + 1] === "\n" ? 2 : 1;
        buffer = buffer.slice(index + separatorLength);

        if (line === "") {
          if (dataLines.length) yield { event: eventName, data: dataLines.join("\n") };
          eventName = "message";
          dataLines = [];
          continue;
        }
        if (line.startsWith(":")) continue;

        const colon = line.indexOf(":");
        const field = colon === -1 ? line : line.slice(0, colon);
        let content = colon === -1 ? "" : line.slice(colon + 1);
        if (content.startsWith(" ")) content = content.slice(1);
        if (field === "event") eventName = content || "message";
        if (field === "data") dataLines.push(content);
      }

      // SSE events without a final blank line are incomplete and are not dispatched.
      if (done) break;
    }
  } finally {
    try { await reader.cancel(); } catch { /* The upstream may already be closed. */ }
    reader.releaseLock();
  }
}

export function encodeSseEvent(event: string, data: unknown): Uint8Array {
  return new TextEncoder().encode(`event: ${event}\ndata: ${JSON.stringify(data)}\n\n`);
}
