import { readSseEvents } from "./sse";

export type ChatResponse = {
  reply: string;
  truncated?: boolean;
};

export async function sendMessage(
  message: string,
  onText?: (replySoFar: string) => void,
): Promise<ChatResponse> {
  const response = await fetch("/api/chat", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ message }),
  });

  if (!response.ok) {
    const data = await response.json().catch(() => null);
    throw new Error(data?.error ?? "Message পাঠানো যায়নি।");
  }

  // Keep the existing complete-JSON version working during the lesson.
  if (response.headers.get("content-type")?.includes("application/json")) {
    const data: ChatResponse = await response.json();
    onText?.(data.reply);
    return data;
  }

  if (!response.body || !response.headers.get("content-type")?.includes("text/event-stream")) {
    throw new Error("The server returned an unsupported response.");
  }

  let reply = "";
  for await (const frame of readSseEvents(response.body)) {
    const data = JSON.parse(frame.data);
    if (frame.event === "error") throw new Error(data.error ?? "The response stream was interrupted.");
    if (frame.event === "done") {
      return { reply, ...(data.stopReason === "max_tokens" ? { truncated: true } : {}) };
    }
    if (frame.event === "text" && typeof data.text === "string") {
      reply += data.text;
      onText?.(reply);
    }
  }

  throw new Error("The stream ended before the response was complete.");
}
