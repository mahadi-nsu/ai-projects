# Raw Chat

Our first GenAI learning project. Chat UI, a browser-to-backend request, and a single-message Anthropic integration are implemented. Provider error diagnosis is the current learning checkpoint.

## Stack

Next.js App Router, TypeScript, React, Tailwind CSS, and npm. The check uses native server-side `fetch` so the HTTP request is easy to follow.

## Run locally

Requires Node.js 20.9+ and npm.

```sh
npm install
npm run dev
```

Open http://localhost:3000.

Use `npm run dev` while editing. `npm start` serves the last production build; run `npm run build` first when testing production behavior.

`.env.local` already exists. If needed, add your key in your editor:

```dotenv
ANTHROPIC_API_KEY=your-key-here
ANTHROPIC_MODEL=claude-haiku-5-5
```

For an organization-scoped key, also set `ANTHROPIC_WORKSPACE_ID` to its intended workspace ID if required. Restart the server after changing environment variables. The **Connection** link opens the existing key-check page at `/connection`.

## Current learning checkpoint

- `/`: chat UI with a composer, message list, pending state, error handling, and New chat.
- `src/lib/send-message.ts`: sends the user's message to `/api/chat` as JSON and returns the backend response to the UI.
- `/api/chat`: accepts `POST { "message": "Hello" }`, calls Anthropic with that single message, and returns `{ "reply": "..." }`. Invalid JSON or messages return HTTP 400.
- `/connection` and `/api/check-key`: the existing Anthropic authentication check.

The chat endpoint reads the server-side key and model configuration, requests a complete response with streaming disabled, and extracts text blocks. It uses a 256-token output limit and a 30-second timeout. Message generation uses API credits. Provider errors are summarized for the browser; the server terminal logs the specific error message with the configured key redacted.

The current UI still has its earlier **Local backend** label and local-practice caption; updating these is pending. Conversation state lives only in browser memory and resets on refresh. Only the latest message is sent to Anthropic, so prior UI messages do not yet give the model conversation context.

The dev script binds to localhost. `.env.local` is ignored by Git; `.env.example` is the shareable template. Never use `NEXT_PUBLIC_` for API secrets or paste real keys into chat.

## What the check does

`Browser → POST /api/check-key → GET https://api.anthropic.com/v1/models?limit=1`

- The browser never receives or supplies the API key.
- The server sends the key only to Anthropic, with a 12-second timeout and caching disabled.
- Only a sanitized result and upstream HTTP status are returned. Provider error bodies and credentials are not logged or forwarded.
- HTTP 200 confirms that this endpoint accepted the key. It does **not** confirm API credits or that a message-generation request will succeed.
- This does not generate messages or check billing. Keep this starter local while we build it.

Reference: [Anthropic List Models API](https://platform.claude.com/docs/en/api/models/list).

## Checks

```sh
npm run lint
npm run typecheck
npm run build
```

## Next learning steps

Discuss each step before implementation: first message request, streaming, stop/abort, conversation history, and usage tracking. The full roadmap is in `../ROADMAP.md`.
