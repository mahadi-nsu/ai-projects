import type { AnthropicStreamEvent } from "./extract-text-delta";
import { encodeSseEvent, readSseEvents } from "./sse";

type StreamOptions = {
  extractText: (event: AnthropicStreamEvent) => string;
  abort: () => void;
  onError?: (details: { reason: string; stopReason: string | null; hasText: boolean }) => void;
};

type ProviderEvent = AnthropicStreamEvent & {
  delta?: { stop_reason?: string };
};

// The browser receives only our text/done/error events, never raw provider errors.
export function createAnthropicTextStream(
  source: ReadableStream<Uint8Array>,
  { extractText, abort, onError }: StreamOptions,
): ReadableStream<Uint8Array> {
  let cancelled = false;

  return new ReadableStream<Uint8Array>({
    async start(controller) {
      let hasText = false;
      let stopReason: string | null = null;
      let failureReason = "stream_interrupted";
      let failureMessage = "The response stream was interrupted. Any text received has been kept. Please try again.";
      try {
        for await (const frame of readSseEvents(source)) {
          if (cancelled) return;
          const event = JSON.parse(frame.data) as ProviderEvent;

          if (!event || typeof event.type !== "string") {
            throw new Error("Invalid stream event.");
          }
          if (event.type === "error") {
            failureReason = "provider_error";
            failureMessage = "Anthropic reported an error during the response. Any text received has been kept. Please try again.";
            throw new Error("Provider stream error.");
          }
          if (event.type === "message_delta" && typeof event.delta?.stop_reason === "string") {
            stopReason = event.delta.stop_reason;
          }
          if (event.type === "message_stop") {
            if (stopReason === "max_tokens" && !hasText) {
              failureReason = "output_token_limit";
              failureMessage = "The output token limit was reached before any answer text was produced. Thinking tokens also use this limit. Increase max_tokens or adjust the model's thinking settings.";
              throw new Error("Output token limit reached.");
            }
            if (!hasText) {
              failureReason = "no_text";
              failureMessage = "The model finished without producing answer text. Check the model's output and thinking settings.";
              throw new Error("No text in stream.");
            }
            controller.enqueue(encodeSseEvent("done", { stopReason }));
            return;
          }

          const text = extractText(event);
          if (text) {
            hasText = true;
            controller.enqueue(encodeSseEvent("text", { text }));
          }
        }
        throw new Error("Stream ended without message_stop.");
      } catch {
        if (!cancelled) {
          onError?.({ reason: failureReason, stopReason, hasText });
          controller.enqueue(encodeSseEvent("error", {
            error: failureMessage,
          }));
        }
      } finally {
        if (!cancelled) controller.close();
        abort();
      }
    },
    cancel() {
      cancelled = true;
      abort();
    },
  });
}
