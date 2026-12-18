export type ChatResponse = {
  reply: string;
};

export async function sendMessage(
  message: string
): Promise<ChatResponse> {
  const response = await fetch("/api/chat", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ message }),
  });

  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.error ?? "Message পাঠানো যায়নি।");
  }

  return data;
}