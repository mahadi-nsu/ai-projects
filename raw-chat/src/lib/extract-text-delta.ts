export type AnthropicStreamEvent = {
  type: string;
  delta?: {
    type?: string;
    text?: string;
  };
};

export function extractTextDelta(
  event: AnthropicStreamEvent
): string {
  if (
    event.type === "content_block_delta" &&
    event.delta?.type === "text_delta" &&
    typeof event.delta.text === "string"
  ) {
    return event.delta.text;
  }

  return "";
}