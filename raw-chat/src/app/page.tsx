"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { sendMessage } from "@/lib/send-message";

type Message = { id: string; role: "user" | "assistant"; content: string; interrupted?: boolean; truncated?: boolean };

export default function Home() {
  const [input, setInput] = useState("");
  const [messages, setMessages] = useState<Message[]>([]);
  const [isSending, setIsSending] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const bottomRef = useRef<HTMLDivElement>(null);
  const sendingRef = useRef(false);

  useEffect(() => {
    if (messages.length || isSending) {
      bottomRef.current?.scrollIntoView({ behavior: "auto", block: "end" });
    }
  }, [messages, isSending]);

  async function handleSend() {
    const text = input.trim();
    if (!text || sendingRef.current) return;
    sendingRef.current = true;

    const userMessage: Message = { id: crypto.randomUUID(), role: "user", content: text };
    const assistantId = crypto.randomUUID();
    let receivedText = false;
    setError(null);
    setIsSending(true);
    setMessages((current) => [...current, userMessage, {
      id: assistantId, role: "assistant", content: "",
    }]);

    try {
      const data = await sendMessage(text, (replySoFar) => {
        if (!replySoFar) return;
        receivedText = true;
        setMessages((current) => current.map((message) =>
          message.id === assistantId ? { ...message, content: replySoFar } : message,
        ));
      });
      setMessages((current) => current.map((message) =>
        message.id === assistantId ? { ...message, content: data.reply, truncated: data.truncated } : message,
      ));
      setInput("");
    } catch (error) {
      if (receivedText) {
        setMessages((current) => current.map((message) =>
          message.id === assistantId ? { ...message, interrupted: true } : message,
        ));
        setInput("");
      } else {
        setMessages((current) => current.filter((message) =>
          message.id !== userMessage.id && message.id !== assistantId,
        ));
      }
      setError(error instanceof Error ? error.message : "Something went wrong. Try again.");
    } finally {
      sendingRef.current = false;
      setIsSending(false);
    }
  }

  function clearConversation() {
    setMessages([]);
    setInput("");
    setError(null);
  }

  return (
    <main className="chat-shell">
      <header className="chat-header">
        <Link className="chat-brand" href="/" aria-label="Raw Chat home">
          <span className="brand-mark" aria-hidden="true">r.</span>
          <span>Raw Chat</span>
        </Link>
        <nav className="chat-actions" aria-label="Chat actions">
          <Link href="/connection">Connection</Link>
          <button className="chat-reset" type="button" onClick={clearConversation} disabled={isSending}>
            <span aria-hidden="true">＋</span> New chat
          </button>
        </nav>
      </header>

      <section className="chat-thread" aria-label="Conversation">
        {messages.length === 0 ? (
          <div className="chat-empty">
            <span className="chat-orbit" aria-hidden="true">✳</span>
            <p className="eyebrow">A LITTLE CURIOSITY GOES A LONG WAY</p>
            <h1>Where should we begin?</h1>
            <p>A question, an idea, a place to start.</p>
          </div>
        ) : (
          <div className="chat-messages" role="log" aria-label="Messages" aria-live="polite" aria-relevant="additions">
            {messages.map((message) => (
              <article className={`chat-message ${message.role}`} key={message.id}>
                <div className="chat-message-label">
                  {message.role === "user" ? "You" : "Claude"}
                  {message.interrupted && <span> · Interrupted</span>}
                </div>
                <div className="chat-message-content">
                  {message.content || <span className="chat-waiting">Waiting for Claude…</span>}
                  {message.role === "assistant" && isSending && message.id === messages.at(-1)?.id && (
                    <span className="chat-cursor" aria-hidden="true" />
                  )}
                </div>
                {message.truncated && <p className="chat-message-note">Answer shortened by the output limit.</p>}
              </article>
            ))}
          </div>
        )}
        <div ref={bottomRef} />
      </section>

      <div className="chat-bottom">
        {error && <div className="chat-error" role="alert">{error}</div>}
        <form className="chat-composer" onSubmit={(event) => { event.preventDefault(); void handleSend(); }} aria-label="Send a message">
          <label htmlFor="message" className="sr-only">Your message</label>
          <textarea
            id="message" value={input} onChange={(event) => setInput(event.target.value)}
            placeholder="What’s on your mind?" rows={3} maxLength={4000} disabled={isSending}
            onKeyDown={(event) => {
              if (event.key === "Enter" && (event.metaKey || event.ctrlKey) && !event.nativeEvent.isComposing) {
                event.preventDefault();
                event.currentTarget.form?.requestSubmit();
              }
            }}
          />
          <div className="chat-composer-footer">
            <span className="chat-mode"><span aria-hidden="true" /> Anthropic</span>
            <button className="chat-send" type="submit" disabled={isSending || !input.trim()}>
              {isSending ? "Sending…" : "Send"}<span aria-hidden="true">↑</span>
            </button>
          </div>
        </form>
        <div className="chat-caption">
          <span>Previous messages aren’t sent yet</span>
          <span>Ctrl / ⌘ + Enter to send</span>
        </div>
      </div>
    </main>
  );
}
