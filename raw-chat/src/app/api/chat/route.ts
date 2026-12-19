import { createAnthropicTextStream } from "@/lib/anthropic-stream";
import { extractTextDelta } from "@/lib/extract-text-delta";

type AnthropicResponse = {
  stop_reason?: string;
  content: Array<{
    type: string;
    text?: string;
  }>;
};

export async function POST(request: Request) {
  // 1. Browser থেকে message পড়া ও যাচাই করা
  let body: unknown;

  try {
    body = await request.json();
  } catch {
    return Response.json(
      { error: "Request body must be valid JSON." },
      { status: 400 }
    );
  }

  const message =
    body && typeof body === "object" && "message" in body
      ? body.message
      : undefined;

  if (typeof message !== "string" || !message.trim()) {
    return Response.json(
      { error: "Please send a non-empty message." },
      { status: 400 }
    );
  }

  if (message.length > 4000) {
    return Response.json(
      { error: "Keep the message within 4,000 characters." },
      { status: 400 }
    );
  }

  // 2. Server-এর configuration পড়া
  const apiKey = process.env.ANTHROPIC_API_KEY?.trim();
  const model = process.env.ANTHROPIC_MODEL?.trim();
  const workspaceId = process.env.ANTHROPIC_WORKSPACE_ID?.trim();

  if (!apiKey || !model) {
    return Response.json(
      { error: "Configure ANTHROPIC_API_KEY and ANTHROPIC_MODEL." },
      { status: 500 }
    );
  }

  const headers: Record<string, string> = {
    "Content-Type": "application/json",
    Authorization: `Bearer ${apiKey}`,
    "anthropic-version": "2026-10-21",
  };

  if (workspaceId) {
    headers["anthropic-workspace-id"] = workspaceId;
  }

  // 3. Anthropic-এর জন্য request তৈরি করা
  const requestBody = {
    model,
    max_tokens: 1024,
    // Haiku 5.5 enables thinking by default. This basic chat lesson needs visible text.
    // Other model families can require different thinking settings.
    ...(model.startsWith("claude-haiku-5-5") ? { thinking: { type: "disabled" } } : {}),
    stream: true,
    messages: [
      {
        role: "user",
        content: message.trim(),
      },
    ],
  };

  const upstreamController = new AbortController();

  try {
    const response = await fetch(
      "https://api.anthropic.com/v1/messages",
      {
        method: "POST",
        headers,
        body: JSON.stringify(requestBody),
        cache: "no-store",
        signal: AbortSignal.any([
          request.signal,
          upstreamController.signal,
          AbortSignal.timeout(30_000),
        ]),
      }
    );

    if (!response.ok) {
      // শুধু server terminal-এ নির্দিষ্ট error দেখাব; key মুছে দিয়ে।
      const errorData = await response.json().catch(() => null);
      const detail = errorData?.error?.message;

      console.error("Anthropic request failed:", {
        status: response.status,
        message:
          typeof detail === "string"
            ? detail.replaceAll(apiKey, "[REDACTED]")
            : "No error details received.",
      });

      const errors: Record<number, string> = {
        400: "Check your model ID, request settings, and API credit balance.",
        401: "Anthropic did not accept the API key.",
        403: "The key does not have permission for this request.",
        429: "Anthropic rate limit reached. Try again shortly.",
      };

      return Response.json(
        {
          error: `Anthropic HTTP ${response.status}: ${
            errors[response.status] ??
            "The provider could not complete the request."
          }`,
        },
        { status: 502 }
      );
    }

    // Streaming transport is ready; the learner supplies the text-event logic.
    if (requestBody.stream) {
      if (!response.body || !response.headers.get("content-type")?.includes("text/event-stream")) {
        await response.body?.cancel();
        return Response.json({ error: "The provider did not return an event stream." }, { status: 502 });
      }

      return new Response(createAnthropicTextStream(response.body, {
        extractText: extractTextDelta,
        abort: () => upstreamController.abort(),
        onError: (details) => console.error("Anthropic stream failed:", details),
      }), {
        headers: {
          "Content-Type": "text/event-stream; charset=utf-8",
          "Cache-Control": "no-cache, no-transform",
          "X-Accel-Buffering": "no",
        },
      });
    }

    // 4. Response-এর text blocks থেকে উত্তর বের করা
    const data: AnthropicResponse = await response.json();

    const reply = data.content
      .filter((block) => block.type === "text")
      .map((block) => block.text ?? "")
      .join("\n")
      .trim();

    if (!reply) {
      return Response.json(
        { error: data.stop_reason === "max_tokens"
          ? "The output token limit was reached before any answer text was produced. Check the model's thinking settings or increase max_tokens."
          : "The model returned no text." },
        { status: 502 }
      );
    }

    // আগের frontend এই একই { reply } format বোঝে।
    return Response.json(
      { reply, ...(data.stop_reason === "max_tokens" ? { truncated: true } : {}) },
      { headers: { "Cache-Control": "no-store" } }
    );
  } catch (error) {
    const timedOut =
      error instanceof Error && error.name === "TimeoutError";

    return Response.json(
      {
        error: timedOut
          ? "The model request timed out. Try again."
          : "Could not complete the model request. Try again.",
      },
      { status: timedOut ? 504 : 502 }
    );
  }
}
