# AI Learning

Hands-on generative AI and agent engineering projects, built one learning step at a time.

## Roadmap

See [ROADMAP.md](ROADMAP.md) for the full learning plan and portfolio goals.

## Projects

| Project | Focus | Progress |
| --- | --- | --- |
| [Raw Chat](raw-chat/) | Model API requests, streaming, context, and usage | Single-message integration in progress |

## Run Raw Chat

```sh
cd raw-chat
npm install
cp .env.example .env.local
# Add your own API key to .env.local in your editor.
npm run dev
```

Copy the environment template only on a fresh checkout. Preserve any existing `.env.local` with your local configuration.

Open http://127.0.0.1:3000. Use `npm run dev` while learning so saved code changes are reflected immediately. `npm start` serves the last production build and requires `npm run build` first.

## Repository layout

This repository contains the roadmap and individual project folders. New projects belong beside `raw-chat/`; they share this root Git repository.

Environment files, dependencies, and generated build outputs are ignored throughout the repository. Only `.env.example` templates with placeholder values belong in Git. API keys stay on the server.
