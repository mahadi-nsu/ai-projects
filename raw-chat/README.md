# Raw Chat

Our first GenAI learning project. Single-message Anthropic replies stream into the chat UI. The learner has implemented text-delta extraction and enabled streaming.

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
- `src/lib/send-message.ts`: sends JSON to `/api/chat`, supports both complete JSON replies and SSE, and updates the UI as text arrives.
- `/api/chat`: accepts `POST { "message": "Hello" }`, calls Anthropic with that single message, and streams text events to the browser. A complete-JSON branch remains available for comparison.
- `src/lib/extract-text-delta.ts`: learner-written extraction function. Returns `delta.text` only from `content_block_delta` events whose delta type is `text_delta`; ignores other event types.
- `src/lib/sse.ts` and `src/lib/anthropic-stream.ts`: supporting transport code handles partial network chunks, UTF-8, event boundaries, completion, and sanitized errors.
- `/connection` and `/api/check-key`: the existing Anthropic authentication check.

The chat endpoint uses a 1,024-token output limit and a 30-second timeout. Haiku 5.5 requests explicitly disable thinking for this introductory chat lesson; other model families may require different thinking settings. Message generation uses API credits. Provider errors are summarized for the browser; the server terminal logs the specific initial error message with the configured key redacted. In-stream diagnostics log only the reason, stop reason, and whether text was received.

If generation stops at `max_tokens` after producing text, the UI retains the answer with a note that it was shortened by the output limit. If the entire budget is consumed before answer text appears, the error explains the token-budget cause. Genuine stream interruptions retain partial text and mark the answer interrupted.

The assistant label is **Claude**. Conversation state lives only in browser memory and resets on refresh. Only the latest message is sent to Anthropic, so prior UI messages do not yet give the model conversation context.

### Streaming lesson

The learner implemented `extractTextDelta()` and changed `requestBody.stream` to `true`. Browser Network shows `text/event-stream`; text is appended as events arrive. The frontend also understands JSON replies if streaming is set to `false` for comparison.

There is no automatic fallback that hides streaming errors. Stop/abort controls will be a separate lesson.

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
npm test
npm run build
```

Automated tests use synthetic responses only. They verify framing, progressive delivery, partial errors, incomplete streams, cancellation, thinking-only budget exhaustion, truncation, and the route's Haiku configuration. Integration tests exercise the learner's actual extractor without loading API keys or calling a provider.

## Next learning steps

Discuss each step before implementation: first message request, streaming, stop/abort, conversation history, and usage tracking. The full roadmap is in `../ROADMAP.md`.
