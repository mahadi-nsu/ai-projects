"use client";

import { useState } from "react";

type CheckResult = { ok: boolean; message: string; httpStatus?: number };

export default function Home() {
  const [checking, setChecking] = useState(false);
  const [result, setResult] = useState<CheckResult | null>(null);

  async function checkKey() {
    setChecking(true);
    setResult(null);
    try {
      const response = await fetch("/api/check-key", { method: "POST" });
      const data: CheckResult = await response.json();
      setResult(data);
    } catch {
      setResult({ ok: false, message: "Could not reach the app server. Please try again." });
    } finally {
      setChecking(false);
    }
  }

  return (
    <main className="shell">
      <header className="brand">
        <span className="brand-mark" aria-hidden="true">r.</span>
        <span>Raw Chat <span className="badge">01 / Connection</span></span>
      </header>
      <section className="card" aria-labelledby="page-title">
        <p className="eyebrow">START WITH A CONNECTION</p>
        <h1 id="page-title">Let’s check your key.</h1>
        <p className="description">
          A small first step for Raw Chat. Verify that Anthropic accepts
          your API key before we build the conversation.
        </p>
        <ol className="steps">
          <li>Open <code>.env.local</code> in this project.</li>
          <li>Set <code>ANTHROPIC_API_KEY</code> and save the file.</li>
          <li>Restart the dev server, then run the check below.</li>
        </ol>
        <button onClick={checkKey} disabled={checking}>
          {checking ? "Checking connection…" : "Check Anthropic connection"}
          <span aria-hidden="true">{checking ? "…" : "↗"}</span>
        </button>
        <div
          className={`result ${result ? (result.ok ? "success" : "error") : ""}`}
          role="status" aria-live="polite" aria-atomic="true"
        >
          <span className="status-dot" aria-hidden="true" />
          <div>
            <strong>
              {checking ? "Contacting Anthropic" : result ? (result.ok ? "Key accepted" : "Check needs attention") : "Ready when you are"}
            </strong>
            <p>
              {checking ? "The request runs on the server." : result?.message ?? "Your API key stays on the server and is never sent to the browser."}
            </p>
            {result?.httpStatus !== undefined && (
              <code className="http-status">Anthropic HTTP {result.httpStatus}</code>
            )}
          </div>
        </div>
        <footer>
          <code>GET /v1/models</code>
          <p>Authentication check only. No message generation or credit balance check.</p>
        </footer>
      </section>
      <p className="footnote">Learn the pieces. Build the conversation.</p>
    </main>
  );
}
