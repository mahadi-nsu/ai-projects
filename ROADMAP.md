# AI Agent Engineer রোডম্যাপ: ১৫টা এজেন্ট বানিয়ে শেখা

Dec 14, 2026 · @Iftekhar Ali

## কীভাবে এই রোডম্যাপ ব্যবহার করবে

মোট ১৫টা এজেন্ট, ১টা Platform Layer আর ১টা Capstone, সপ্তাহে ১০–১২ ঘণ্টা দিলে প্রায় ৪৪ সপ্তাহ (১০–১১ মাসের মতো)। প্রতিটা এজেন্ট আগেরটার উপর দাঁড়িয়ে নতুন একটা কনসেপ্ট শেখায়, আর শেষে সব জোড়া লাগিয়ে তুমি Claude-এর মতো একটা পুরো চ্যাট অ্যাপ বানাবে।

**মূল নিয়ম (এগুলো মেনে চললে শেখাটা গভীর হবে):**

1. **আগে from scratch, পরে framework।** প্রথম ২টা এজেন্ট কোনো framework ছাড়া সরাসরি LLM API দিয়ে বানাবে। Agent loop নিজে লিখলে বুঝবে framework আসলে কী লুকাচ্ছে।
2. **Eval প্রথম দিন থেকেই।** এজেন্ট ৩ থেকে প্রতিটা প্রজেক্টে ছোট একটা eval set (২০–৫০টা টেস্ট কেস) রাখবে। ইন্টারভিউতে এটাই তোমাকে আলাদা করবে।
3. **প্রতিটা প্রজেক্ট শিপ করবে।** GitHub repo + README + ২ মিনিটের ডেমো ভিডিও + eval রেজাল্ট। "Done" মানে deployed, শুধু localhost-এ চলা না।
4. **একটা শেখার লগ রাখবে।** প্রতি প্রজেক্ট শেষে একটা ছোট ব্লগ পোস্ট: কী ভাঙলো, কীভাবে ঠিক করলে। এটা পরে পোর্টফোলিও হবে।
5. **সব প্রজেক্ট এক platform-এ।** সপ্তাহ ৭-এ বানানো Platform Layer (LLM gateway + কেন্দ্রীয় observability + alerting + feedback loop) পরের প্রতিটা প্রজেক্ট ব্যবহার করবে। Platform-এ যুক্ত না হলে কোনো প্রজেক্ট "Done" না।

**স্ট্যাক সিদ্ধান্ত:**

- **প্রধান ভাষা TypeScript।** তুমি ফ্রন্টএন্ড থেকে আসছো, তাই Next.js + Vercel AI SDK + MCP TypeScript SDK দিয়ে দ্রুত আগাবে। ফ্রন্টএন্ড + এজেন্ট একসাথে জানা "AI Product Engineer" রোলের জন্য সবচেয়ে বড় প্লাস।
- **দ্বিতীয় ভাষা Python (কাজ চালানোর মতো)।** অনেক AI জব আর eval টুল (Ragas, DeepEval, LangGraph-এর সবচেয়ে পরিপক্ব ভার্সন) Python-এ। এজেন্ট ৬, ১১, ১২, ১৩ আর ১৪ Python-এ করবে। এজেন্ট ১৫-এ ব্রাউজারের অংশ TypeScript-এ, আর মোবাইলের অংশ React Native বা Swift/Kotlin-এ।
- **মডেল:** একটা প্রধান provider (Anthropic বা OpenAI) দিয়ে শুরু করো, তবে AI SDK-এর provider abstraction রাখো যাতে মডেল বদলে তুলনা করতে পারো। খরচ কমাতে ডেভেলপমেন্টে ছোট মডেল (Haiku / mini ক্লাস) আর Ollama দিয়ে লোকাল মডেল।
- **ডাটাবেস:** Postgres + pgvector (Neon বা Supabase)। আলাদা vector DB লাগবে না।
- **Platform:** সপ্তাহ ৭ থেকে সব মডেল কল একটা LLM gateway দিয়ে যাবে (self-hosted LiteLLM দিয়ে শুরু)। আর সব trace যাবে self-hosted Langfuse-এ, OpenTelemetry দিয়ে। বিস্তারিত নিচের Platform Layer সেকশনে।

## পুরো রোডম্যাপ এক নজরে

সপ্তাহের হিসাব ১০–১২ ঘণ্টা/সপ্তাহ ধরে। তুমি বেশি সময় দিলে আগে শেষ হবে, কিন্তু কোনো ধাপ বাদ দিও না।

| # | সপ্তাহ | কী বানাবে | মূল কনসেপ্ট | প্রধান টুল |
| --- | --- | --- | --- | --- |
| ০ | ১–২ | Foundation | LLM ও transformer-এর ধারণা, token, sampling, model selection | Provider API, Playground |
| ১ | ৩–৪ | Raw Chat | Streaming, message history, structured output, prompt caching | Next.js, AI SDK (শুধু UI), সরাসরি API |
| ২ | ৫–৬ | Research Assistant | Tool calling, agent loop, ReAct, Generative UI | নিজের লেখা loop → AI SDK |
| P | ৭ | Platform Layer | LLM gateway, কেন্দ্রীয় observability, alerting, feedback loop, deployment orchestration | LiteLLM / Vercel AI Gateway, Langfuse, OpenTelemetry, Docker Compose |
| ৩ | ৮–১০ | Docs Q&A | RAG, hybrid search, reranking, GraphRAG, multimodal ডকুমেন্ট, **প্রথম eval** | pgvector, embeddings, Ragas |
| ৪ | ১১–১২ | Data Analyst | Text-to-SQL, semantic layer, self-correction, code interpreter | Postgres, sandbox |
| ৫ | ১৩–১৪ | MCP Hub | MCP server + client, OAuth, agent identity, tool security | MCP TypeScript SDK |
| ৬ | ১৫–১৭ | Personal Assistant | Memory, state, checkpoint, human-in-the-loop, context engineering | LangGraph (Python) |
| ৭ | ১৮–১৯ | Background Agent | Webhook, cron, durable execution, idempotency | GitHub App, Inngest বা Temporal |
| ৮ | ২০–২২ | Mini Coding Agent | Agent harness, sandbox, plan→act→verify, subagent, skills | Claude Agent SDK / নিজের harness, Docker/E2B |
| ৯ | ২৩–২৪ | Browser Agent | Browser use, computer use, ওয়েবপেজ দিয়ে prompt injection | Playwright, Stagehand, Browser Use |
| ১০ | ২৫–২৭ | Deep Research Team | Multi-agent orchestration, workflow patterns, A2A | OpenAI Agents SDK বা LangGraph |
| ১১ | ২৮–৩০ | Production Hardening | Observability, eval pipeline, synthetic data, prompt versioning, guardrails, cost, online eval, drift detection | Langfuse, Promptfoo, DeepEval, OpenTelemetry |
| ১২ | ৩১–৩২ | Voice Agent | STT/TTS pipeline, realtime, turn detection, latency | LiveKit Agents, Pipecat |
| ১৩ | ৩৩–৩৫ | Local LLM + Fine-tuned Small Model | লোকাল সার্ভিং, quantization, কখন fine-tune, LoRA/QLoRA, distillation | llama.cpp, Ollama, vLLM, Unsloth / Hugging Face PEFT |
| ১৪ | ৩৬–৩৮ | My Clone | নিজের ডেটা প্রস্তুতি, PII মোছা, few-shot বনাম RAG বনাম LoRA, style eval, গোপনীয়তা | এজেন্ট ১৩-এর পাইপলাইন, pgvector, লোকাল মডেল |
| ১৫ | ৩৯–৪০ | On-device LLM | WebGPU, মোবাইল রানটাইম, quantization, ডিভাইসের সীমা, hybrid routing | WebLLM, Transformers.js, llama.cpp, MLC LLM, Apple Foundation Models, Gemini Nano |
| ★ | ৪১–৪৪ | Capstone: নিজের "Claude" | উপরের সবকিছু এক অ্যাপে | তোমার নিজের কোড |

## সিলেবাস কভারেজ ম্যাপ

প্রতিটা টপিক অন্তত একটা এজেন্টে হাতে-কলমে করা হবে, কোনোটা শুধু পড়ে শেষ না।

| টপিক | কোথায় শিখবে |
| --- | --- |
| LLM-এর মৌলিক ধারণা, transformer, model selection | Phase 0 |
| Prompt engineering, structured output | Phase 0, ১ |
| Streaming চ্যাট UI, prompt caching | ১ |
| Tool calling, agent loop, generative UI | ২ |
| RAG, chunking, hybrid search, reranking | ৩ |
| Agentic RAG, GraphRAG, multimodal ডকুমেন্ট | ৩ |
| Structured data, text-to-SQL, semantic layer | ৪ |
| MCP: server, client, OAuth, security | ৫ |
| Agent identity ও permission | ৫, ৭ |
| Memory, context engineering | ১, ৬ |
| State, checkpoint, human-in-the-loop | ৬ |
| Event-driven, scheduled job, durable execution | ৭ |
| Agent harness, sandbox, subagent, skills | ৮ |
| Browser use ও computer use | ৯ |
| Multi-agent orchestration, workflow pattern, A2A | ১০ |
| Observability ও tracing | ১১ |
| Evals: offline, online, trajectory, LLM-as-judge | ৩ থেকে প্রতিটায়, পূর্ণ রূপে ১১ |
| Synthetic data ও user simulation | ১১ |
| Prompt versioning ও A/B test | ১১ |
| Guardrails, prompt injection, red teaming | ৫, ৯, ১১ |
| খরচ, latency, model routing | ১, Platform, ১১, ১৩, ১৫ |
| LLM gateway: API key, rate limit, cache, খরচের হিসাব, fallback | Platform (সপ্তাহ ৭), তারপর প্রতিটায় ব্যবহার |
| কেন্দ্রীয় observability, ড্যাশবোর্ড, alerting | Platform, উন্নত রূপ ১১ |
| ইউজার ফিডব্যাক লুপ (👍/👎 → eval set) | Platform, ৩ থেকে প্রতিটায় |
| Online eval sampling, drift detection, alert tuning | ১১ |
| Deployment orchestration: Docker, health check, একাধিক সার্ভিস | Platform |
| Voice ও realtime | ১২ |
| Fine-tuning, LoRA/QLoRA, distillation, লোকাল মডেল (llama.cpp, Ollama, vLLM) | ১৩, ১৪ |
| নিজের ডেটা দিয়ে personalization ও style cloning | ১৪ |
| PII redaction ও ব্যক্তিগত ডেটার গোপনীয়তা | ১১, ১৪ |
| On-device LLM (ব্রাউজার ও মোবাইল), on-device বনাম cloud hybrid routing | ১৫ |
| Agent UX, artifacts | ২, Capstone |
| System design ও ইন্টারভিউ | চাকরির প্রস্তুতি অংশ |

## Phase 0: ফাউন্ডেশন (সপ্তাহ ১–২)

লক্ষ্য: LLM-কে একটা "black box" হিসেবে না দেখে, এর আচরণ বুঝে কাজ করা। কোনো প্রজেক্ট নেই, শুধু হাতে-কলমে পরীক্ষা।

**কী শিখবে:**

- Transformer কীভাবে কাজ করে: embedding, attention, next-token prediction (গণিতে না ডুবে ধারণা পর্যায়ে)
- আজকের chat model কীভাবে তৈরি: pre-training → instruction tuning → RLHF
- Token, tokenizer, context window, input বনাম output token-এর দাম
- Temperature, top-p, stop sequence, max tokens: কোনটা কখন বদলাবে
- System prompt, user/assistant role, few-shot example
- Structured output (JSON Schema) কেন free-text parse করার চেয়ে ভালো
- Hallucination কেন হয়, আর model "জানে না" এটা বলাতে কী করতে হয়
- Reasoning/extended thinking মোড কখন লাগে, কখন শুধু খরচ বাড়ায়
- Model selection: বেঞ্চমার্ক কীভাবে পড়বে, বড়/ছোট/ওপেন মডেলের মান, খরচ আর latency-এর trade-off

**হাতে-কলমে কাজ:**

- [ ] Provider-এর API key নাও, curl দিয়ে একটা request পাঠাও, response-এর `usage` ফিল্ড পড়ো
- [ ] একই prompt ৩টা আলাদা temperature-এ ১০ বার চালাও, পার্থক্য লিখে রাখো
- [ ] একটা JSON Schema দিয়ে structured output বের করো (যেমন: ইমেইল থেকে নাম, তারিখ, কাজ)
- [ ] Anthropic-এর prompt engineering গাইড পুরোটা পড়ো
- [ ] Karpathy-র “Let’s build GPT” ভিডিও দেখে নোটবুকে ছোট একটা GPT নিজে চালাও
- [ ] একই ১০টা প্রশ্ন ৩টা মডেলে (বড়, ছোট, লোকাল) চালিয়ে মান, খরচ আর সময়ের টেবিল বানাও

**Done মানে:** তুমি যেকোনো কাউকে ৫ মিনিটে বোঝাতে পারবে একটা API call-এ কত টাকা খরচ হয় আর কেন।

## এজেন্ট ১: Raw Chat (সপ্তাহ ৩–৪)

**কী বানাবে:** Claude-এর মতো একটা চ্যাট UI, কোনো agent framework ছাড়া। Backend-এ সরাসরি provider API কল, frontend-এ streaming।

**কী শিখবে:**

- Streaming (SSE): token আসার সাথে সাথে UI আপডেট, stop/abort
- Conversation state: messages array কীভাবে প্রতিবার পুরোটা পাঠাতে হয়, আর এর খরচ
- Context window ভরে গেলে কী করবে: truncation বনাম summarization
- Prompt caching: system prompt আর লম্বা history cache করে খরচ ও latency কমানো
- Token আর খরচ ট্র্যাক করা

**ফিচার চেকলিস্ট:**

- [ ] Markdown + code highlighting + copy button
- [ ] Stop, Regenerate, Edit message (branch তৈরি হয়)
- [ ] Model switcher (২টা provider)
- [ ] প্রতিটা মেসেজের নিচে token count আর খরচ দেখাও
- [ ] Conversation সেভ (Postgres), sidebar-এ তালিকা, auto-title (ছোট মডেল দিয়ে)
- [ ] লম্বা কথোপকথনে পুরনো অংশ summarize করে context ছোট রাখো

**স্ট্রেচ:** ফাইল/ইমেজ আপলোড (multimodal input)।

**Done মানে:** deployed URL, ৫০ মেসেজের কথোপকথন ভাঙে না, আর README-তে একটা টেবিল: caching চালু আর বন্ধ অবস্থায় খরচের তুলনা। **Platform:** সপ্তাহ ৭-এ Platform Layer তৈরি হলে এজেন্ট ১-কেও সরাসরি API কল থেকে gateway-তে সরাতে হবে, আর তার trace কেন্দ্রীয় ড্যাশবোর্ডে দেখা যাবে।

## এজেন্ট ২: Research Assistant — tool calling from scratch (সপ্তাহ ৫–৬)

**কী বানাবে:** এজেন্ট ১-এর চ্যাটে টুল যোগ করো: web search, web page fetch, calculator, weather। প্রশ্ন পেলে এজেন্ট নিজে ঠিক করবে কোন টুল কখন ডাকবে, তারপর সোর্সসহ উত্তর দেবে।

এটাই রোডম্যাপের সবচেয়ে গুরুত্বপূর্ণ সপ্তাহ। এজেন্ট আসলে একটা loop: model টুল চায় → তুমি টুল চালাও → ফলাফল ফেরত দাও → model আবার ভাবে → যতক্ষণ না সে থামে।

**কী শিখবে:**

- Function/tool calling: JSON Schema দিয়ে tool definition, `tool_use` আর `tool_result` মেসেজ
- Agent loop নিজের হাতে (\~১৫০ লাইন): max iterations, timeout, error হলে model-কে error ফেরত দেওয়া
- Parallel tool calls
- Tool design: ভালো নাম, পরিষ্কার description, ছোট আউটপুট। খারাপ tool description মানে খারাপ এজেন্ট
- ReAct প্যাটার্ন (Reason + Act)
- Generative UI: টুল চলার সময় UI-তে স্টেট দেখানো ("Searching…", সোর্স কার্ড)। এখানে তোমার ফ্রন্টএন্ড দক্ষতা সবচেয়ে বেশি কাজে লাগবে

**ফিচার চেকলিস্ট:**

- [ ] প্রথমে framework ছাড়া নিজের loop লেখো
- [ ] তারপর একই জিনিস Vercel AI SDK-এর tool loop দিয়ে লেখো, দুটোর তুলনা README-তে
- [ ] প্রতিটা উত্তরে inline citation \[1\], \[2\] আর সোর্স কার্ড
- [ ] টুল কল আর তার input/output UI-তে collapsible অবস্থায় দেখাও
- [ ] Loop ১০ ধাপ পেরোলে থামাও আর ব্যবহারকারীকে জানাও

**স্ট্রেচ:** একটা sandboxed code execution টুল (চার্ট বানানোর জন্য)।

**Done মানে:** ১০টা কঠিন প্রশ্নের তালিকা, যেগুলোর উত্তরে ২টার বেশি টুল কল লাগে, আর প্রতিটায় এজেন্ট ঠিক সোর্স দেখায়। **Platform:** এজেন্ট ২-এর পরেই Platform Layer বানাবে (নিচের সেকশন)। এরপর এজেন্ট ২-এর সব মডেল কল gateway দিয়ে যাবে, আর প্রতিটা টুল কল আলাদা span হিসেবে trace হবে।

## Platform Layer: orchestration ও monitoring, সব প্রজেক্টের ভিত্তি (সপ্তাহ ৭)

**কী বানাবে:** কয়েকটা ছোট shared সার্ভিস, যেগুলো এজেন্ট ২ থেকে শুরু করে পরের সব প্রজেক্ট ব্যবহার করবে। কোনো এজেন্ট আর সরাসরি provider API ডাকবে না। সব কল যাবে gateway দিয়ে, আর সব trace জমা হবে এক জায়গায়। ফলে একটা ড্যাশবোর্ডেই দেখা যাবে কোন এজেন্টে কত খরচ, কত error, কত latency, আর মান কেমন।

**কী শিখবে:**

- **LLM gateway:** সব মডেল কল এক জায়গা দিয়ে যায়। API key থাকে শুধু gateway-তে, প্রতিটা প্রজেক্ট পায় নিজের virtual key। এর সাথে rate limit, response cache, প্রজেক্ট অনুযায়ী খরচের হিসাব, আর provider বন্ধ থাকলে fallback। অপশন তিনটা:
    - LiteLLM proxy: ওপেন-সোর্স, self-host করা যায়
    - Vercel AI Gateway: managed, ক্রম অনুযায়ী model fallback আছে
    - OpenRouter: managed, বড় মডেল ক্যাটালগ

    শেখার জন্য self-hosted LiteLLM দিয়ে শুরু করো, কারণ ভেতরে কী হচ্ছে দেখা যায়। এটা Ollama-র মতো লোকাল মডেলও route করতে পারে, যা এজেন্ট ১৩–১৫-এ লাগবে।
- **কেন্দ্রীয় observability:** সব প্রজেক্টের trace যাবে এক self-hosted Langfuse-এ, OpenTelemetry দিয়ে। প্রতিটা trace-এ `project`, `agent`, `user` আর `prompt_version` tag থাকবে। OTel-এর GenAI semantic conventions এখনও "Development" স্ট্যাটাসে, তাই attribute-এর নাম বদলাতে পারে। Langfuse নিজের দিকে সেগুলো map করে নেয়।
- **এক ড্যাশবোর্ড:** সব এজেন্টের খরচ, error rate, p50/p95 latency আর মান (eval আর feedback স্কোর), প্রজেক্ট অনুযায়ী ভাগ করা।
- **Alerting:** তিন ধরনের alert, শুরুতে সাধারণ থ্রেশহোল্ড দিয়ে। উন্নত রূপ এজেন্ট ১১-এ।
    - খরচ হঠাৎ বাড়লে, যেমন দিনের খরচ গত ৭ দিনের গড়ের ৩ গুণ হলে
    - Error rate একটা সীমা পেরোলে
    - মান ধীরে খারাপ হলে (drift), অর্থাৎ 👍 রেট বা eval স্কোরের চলমান গড় নামতে থাকলে
- **ইউজার ফিডব্যাক লুপ:** প্রতিটা উত্তরে 👍/👎 (সাথে ঐচ্ছিক কমেন্ট), যা trace-এর সাথে score হিসেবে জমা হয়। সপ্তাহে একবার 👎 পাওয়া trace পড়ে সেগুলো eval set-এ নতুন কেস হিসেবে যোগ করবে।
- **Deployment orchestration:** প্রতিটা সার্ভিসের Docker image থাকবে। `docker compose` দিয়ে gateway, Langfuse, Postgres আর এজেন্টগুলো একসাথে চলবে। প্রতিটা সার্ভিসে `/health` endpoint আর health check থাকবে, আর config হবে environment অনুযায়ী (dev/prod)।

**ফিচার চেকলিস্ট:**

- [ ] Gateway-তে ২টা provider আর ১টা fallback চেইন। একটা provider-এর key ইচ্ছা করে ভুল দিয়ে fallback টেস্ট করো
- [ ] প্রতিটা প্রজেক্টের জন্য আলাদা virtual key আর মাসিক বাজেট সীমা
- [ ] Self-hosted Langfuse, যেখানে এজেন্ট ১ আর ২-এর সব কল trace হয়
- [ ] এক ড্যাশবোর্ডে প্রজেক্ট অনুযায়ী খরচ, error, latency আর feedback
- [ ] কমপক্ষে ৩টা alert (খরচ, error rate, মান), যা ইমেইল বা Slack-এ পৌঁছায়
- [ ] চ্যাট UI-তে 👍/👎, আর 👎 থেকে eval কেস বানানোর ছোট স্ক্রিপ্ট
- [ ] `docker compose up` দিলে পুরো স্ট্যাক চালু হয়, আর সব সার্ভিসের health check পাস করে
- [ ] এজেন্ট ১-কে সরাসরি API কল থেকে gateway-তে সরাও

**স্ট্রেচ:** Gateway-তে semantic cache (একই ধরনের প্রশ্নে cached উত্তর), আর তার hit rate ও খরচ সাশ্রয় মাপা।

**Done মানে:** README-তে লেখা ধাপ মেনে একটা নতুন প্রজেক্ট ১৫ মিনিটে platform-এ যুক্ত করা যায়। একটা provider বন্ধ করে দিলেও চ্যাট চলে। আর ড্যাশবোর্ডে এজেন্ট ১ ও ২-এর খরচ আলাদা দেখা যায়।

**এখন থেকে নিয়ম:** প্রতিটা এজেন্টের "Done মানে"-তে Platform Layer-এ যুক্ত থাকা বাধ্যতামূলক। মানে সব মডেল কল gateway দিয়ে যাবে, সব trace কেন্দ্রীয় Langfuse-এ যাবে, আর ড্যাশবোর্ডে প্রজেক্টটার আলাদা লাইন থাকবে।

## এজেন্ট ৩: Docs Q&A — RAG আর প্রথম evals (সপ্তাহ ৮–১০)

**কী বানাবে:** PDF/Markdown আপলোড করলে সেই ডকুমেন্ট থেকে উত্তর দেয় এমন একটা চ্যাট। প্রতিটা উত্তরে কোন পেজের কোন অংশ থেকে এলো সেটা দেখাবে। ভালো ডেটাসেট: কোনো ওপেন-সোর্স লাইব্রেরির পুরো ডকুমেন্টেশন (যেমন Next.js docs)।

**কী শিখবে:**

- Embeddings কী, cosine similarity, কেন "অর্থ" দিয়ে খোঁজা যায়
- Chunking: fixed-size, heading-ভিত্তিক, overlap; ভুল chunking-ই RAG ভাঙার এক নম্বর কারণ
- Hybrid search: vector + keyword (BM25), তারপর reranker
- Metadata filtering (ডকুমেন্ট, তারিখ, ব্যবহারকারী অনুযায়ী)
- Contextual retrieval: প্রতিটা chunk-এর সাথে ছোট প্রসঙ্গ জুড়ে দেওয়া
- **Multimodal ingestion:** স্ক্যান করা PDF, টেবিল আর ছবি (OCR বা vision model দিয়ে বর্ণনা)
- **GraphRAG:** entity আর relation দিয়ে knowledge graph; কোন প্রশ্নে সাধারণ RAG-এর চেয়ে ভালো (একাধিক ডকুমেন্ট জুড়ে উত্তর), কোথায় শুধু খরচ বাড়ায়
- **Agentic RAG:** retrieval-কে একটা টুল বানাও, যাতে এজেন্ট নিজে query রিরাইট করে, দরকার হলে বারবার খোঁজে
- **Evals-এর প্রথম পাঠ:** golden dataset, retrieval metric (recall@k, MRR), answer metric (faithfulness, relevance), LLM-as-judge

**ফিচার চেকলিস্ট:**

- [ ] Ingestion pipeline: parse → chunk → embed → pgvector-এ রাখো
- [ ] শুধু vector search দিয়ে v1, তারপর hybrid + rerank দিয়ে v2
- [ ] হাতে লেখা ৩০–৫০টা প্রশ্ন-উত্তর জোড়া (golden set), প্রতিটার সঠিক সোর্স chunk চিহ্নিত
- [ ] Eval স্ক্রিপ্ট: v1 বনাম v2-এর recall@5 আর faithfulness স্কোর
- [ ] উত্তর না জানলে "ডকুমেন্টে নেই" বলবে, বানিয়ে বলবে না
- [ ] ক্লিকযোগ্য citation, ক্লিক করলে সোর্স অংশ হাইলাইট
- [ ] টেবিল আর ছবিওয়ালা অন্তত ২টা PDF ঠিকমতো ingest, এগুলোর জন্য আলাদা eval প্রশ্ন
- [ ] ছোট পরিসরে GraphRAG (Microsoft GraphRAG বা LightRAG): ২০টা multi-hop প্রশ্নে সাধারণ RAG-এর সাথে মান আর খরচের তুলনা

**স্ট্রেচ:** একই প্রশ্নে ২টা embedding মডেলের তুলনা; permission-aware retrieval (ইউজার শুধু নিজের অনুমতি থাকা ডকুমেন্ট থেকে উত্তর পাবে)।

**Done মানে:** README-তে একটা টেবিল যেখানে প্রতিটা পরিবর্তন (chunk size, hybrid, rerank) eval স্কোর কতটা বদলালো সেটা দেখা যায়। "আমার মনে হলো ভালো হয়েছে" নয়, সংখ্যা দিয়ে প্রমাণ। **Platform:** সব কল gateway দিয়ে যায়, retrieval আর generation আলাদা span হিসেবে trace হয়, আর 👍/👎 ফিডব্যাক থেকে golden set-এ নতুন কেস আসে।

## এজেন্ট ৪: Data Analyst — text-to-SQL (সপ্তাহ ১১–১২)

**কী বানাবে:** একটা এজেন্ট, যাকে সাধারণ ভাষায় প্রশ্ন করলে সে একটা Postgres ডাটাবেস (যেমন নমুনা sales বা finance ডেটা) থেকে SQL লিখে চালায়, তারপর টেবিল আর চার্টসহ উত্তর দেয়। এখানে ডেটা structured, তাই RAG-এর দক্ষতা বেশি কাজে লাগে না।

**কী শিখবে:**

- Schema-কে context-এ দেওয়া: টেবিল, কলামের বর্ণনা, relation, sample row; বড় স্কিমায় দরকারি টেবিল আগে খুঁজে বের করা
- Semantic layer: “revenue” বা “active customer”-এর মতো ব্যবসায়িক শব্দের নির্দিষ্ট সংজ্ঞা এজেন্টকে দেওয়া
- Self-correction loop: SQL error বা অদ্ভুত ফলাফল দেখে এজেন্ট নিজে query ঠিক করবে
- Code interpreter: sandbox-এ pandas দিয়ে হিসাব আর চার্ট
- নিরাপত্তা: read-only DB user, শুধু SELECT, row limit, query timeout
- Eval: execution accuracy (ফলাফল মেলে কিনা), শুধু SQL-এর লেখা মেলানো নয়

**ফিচার চেকলিস্ট:**

- [ ] ৫–১০ টেবিলের নমুনা ডাটাবেস লোড করো
- [ ] Schema বর্ণনা আর মেট্রিক সংজ্ঞার একটা ফাইল (semantic layer)
- [ ] Generate → validate (read-only check) → run → error হলে retry
- [ ] ফলাফলের টেবিল, অটো চার্ট, আর "কোন SQL চালালাম" collapsible অবস্থায়
- [ ] ৫০টা প্রশ্নের eval set, execution accuracy স্কোর

**স্ট্রেচ:** CSV/Excel আপলোড করলে টেম্প টেবিল বানিয়ে একই এজেন্ট দিয়ে প্রশ্ন করা যাবে।

**Done মানে:** README-তে execution accuracy সংখ্যা, আর কোনো query ডেটা বদলাতে পারে না এটা টেস্ট দিয়ে প্রমাণিত। **Platform:** সব কল gateway দিয়ে যায়। প্রতিটা SQL চেষ্টা আর retry trace-এ দেখা যায়, আর ব্যর্থ query-র হার ড্যাশবোর্ডে থাকে।

## এজেন্ট ৫: MCP Hub — server + client (সপ্তাহ ১৩–১৪)

**কী বানাবে:** দুই দিকই। (ক) নিজের একটা MCP server, যেমন তোমার কোনো অ্যাপের ডাটাবেস বা GitHub issues এক্সপোজ করে। (খ) তোমার চ্যাট অ্যাপকে MCP client বানাও, যাতে যেকোনো MCP server URL দিলে তার টুল চ্যাটে চলে আসে।

**কী শিখবে:**

- MCP-এর মূল জিনিস: Tools, Resources, Prompts; JSON-RPC; client আর server-এর দায়িত্ব
- সর্বশেষ স্পেক [2026-07-28](https://modelcontextprotocol.io/specification/2026-07-28): stateless core (প্রোটোকল-লেভেল session নেই), Streamable HTTP transport। State লাগলে টুল একটা handle (যেমন `basket_id`) ফেরত দেয়, model সেটা পরের কলে পাঠায়
- Extensions: MCP Apps (server-rendered UI) আর Tasks (লম্বা কাজ)। ফ্রন্টএন্ড ডেভ হিসেবে MCP Apps তোমার জন্য ভালো নিশানা
- Authorization ও agent identity: OAuth 2.1, remote server-এ লগইন, এজেন্ট ইউজারের হয়ে কাজ করলে কোন scope-এর token পাবে, least privilege, token expiry আর revoke
- **MCP security:** tool poisoning, tool result দিয়ে prompt injection, অতিরিক্ত permission, token ফাঁস। Web security জানা থাকলে এটা তোমার স্পষ্ট এডভান্টেজ

**ফিচার চেকলিস্ট:**

- [ ] MCP TypeScript SDK দিয়ে server, কমপক্ষে ৫টা টুল + ১টা resource
- [ ] MCP Inspector দিয়ে টেস্ট, তারপর Claude বা অন্য কোনো MCP client-এ লাগিয়ে দেখো
- [ ] Server deploy (serverless/edge), OAuth সহ
- [ ] চ্যাট অ্যাপে "Add MCP server" সেটিংস, কোন টুল চালু/বন্ধ তা বেছে নেওয়ার UI
- [ ] ঝুঁকিপূর্ণ টুল (delete, send) চালানোর আগে ব্যবহারকারীর অনুমোদন
- [ ] একটা "খারাপ" server বানাও যার tool result-এ injection আছে, দেখো তোমার client ধরতে পারে কিনা

**স্ট্রেচ:** একটা MCP App, যেখানে server চ্যাটের ভেতর ছোট একটা interactive UI দেখায়।

**Done মানে:** তোমার server অন্য কেউ শুধু URL দিয়ে নিজের client-এ যোগ করতে পারে, আর README-তে একটা threat model আছে। **Platform:** চ্যাট অ্যাপের মডেল কল gateway দিয়ে যায়, আর প্রতিটা MCP টুল কল (কোন server, কোন টুল, অনুমোদন হয়েছিল কিনা) trace-এ দেখা যায়।

## এজেন্ট ৬: Personal Assistant — memory, state, human-in-the-loop (সপ্তাহ ১৫–১৭, Python)

**কী বানাবে:** একটা ব্যক্তিগত অ্যাসিস্ট্যান্ট যে ইমেইল/ক্যালেন্ডার (অথবা নকল ডাটা) নিয়ে কাজ করে, তোমার পছন্দ মনে রাখে, আর কোনো কিছু পাঠানোর আগে থেমে অনুমোদন চায়। অ্যাপ বন্ধ হয়ে গেলেও কাজ যেখানে থেমেছিল সেখান থেকে চলবে।

**কী শিখবে:**

- Memory-এর ধরন: short-term (এই কথোপকথন), long-term (ব্যবহারকারীর তথ্য, পছন্দ), episodic (আগে কী করা হয়েছিল)
- Memory extraction: কোন তথ্য সেভ করবে, কোনটা করবে না, পুরনো তথ্য কীভাবে আপডেট
- **Context engineering:** কোন মুহূর্তে context-এ কী ঢুকবে তা ডিজাইন করা (compaction, নোট রাখা, just-in-time retrieval)। এখন এটাকে prompt engineering-এর পরের ধাপ হিসেবে দেখা হয়
- State machine হিসেবে এজেন্ট: LangGraph-এর node, edge, checkpointer
- Human-in-the-loop: interrupt → মানুষের সিদ্ধান্ত → resume
- Durable execution: crash হলে কাজ হারানো না

**ফিচার চেকলিস্ট:**

- [ ] LangGraph (Python) দিয়ে graph: classify → draft → approve → send
- [ ] Postgres checkpointer, প্রসেস মাঝপথে kill করে resume করে দেখো
- [ ] Long-term memory store, UI-তে "আমি তোমার সম্পর্কে কী জানি" পেজ, যেখানে ডিলিট করা যায়
- [ ] Approve / Edit / Reject বাটনসহ approval UI
- [ ] Python backend-কে তোমার TS চ্যাট UI-এর সাথে streaming API দিয়ে জোড়ো

**স্ট্রেচ:** একাধিক ইউজারের memory আলাদা রাখা, আর ভুল memory সংশোধনের flow।

**Done মানে:** এক সপ্তাহ নিজে ব্যবহার করো; এজেন্ট কোনো দিন অনুমোদন ছাড়া কিছু পাঠায়নি, আর আগের দিনের পছন্দ পরের দিন মনে রেখেছে। **Platform:** Python backend-ও একই gateway আর Langfuse ব্যবহার করে, আর প্রতিটা interrupt/resume trace-এ দেখা যায়।

## এজেন্ট ৭: Background Agent — event-driven ও scheduled (সপ্তাহ ১৮–১৯)

**কী বানাবে:** চ্যাট ছাড়া চলা এজেন্ট। GitHub-এ PR খুললে webhook আসে, এজেন্ট diff পড়ে review comment দেয়। আর প্রতিদিন সকালে নির্দিষ্ট সময়ে খোলা issue triage করে Slack বা ইমেইলে সারসংক্ষেপ পাঠায়।

**কী শিখবে:**

- Trigger-এর ধরন: webhook, cron/schedule, queue message
- Durable execution: Inngest বা Temporal দিয়ে ধাপে ধাপে কাজ, retry, crash থেকে ফেরা
- Idempotency: একই webhook দুবার এলেও একবারই কাজ হবে
- Long-running job, timeout, dead-letter queue
- Agent identity: এজেন্টের নিজস্ব bot account বা GitHub App, ন্যূনতম permission
- কেউ না দেখলে কী কাজ স্বয়ংক্রিয় চলবে, আর কোনটায় অনুমোদন লাগবে

**ফিচার চেকলিস্ট:**

- [ ] GitHub App বানাও, webhook signature যাচাই করো
- [ ] PR review-কে durable workflow হিসেবে চালাও
- [ ] একই event দুবার পাঠিয়ে idempotency টেস্ট করো
- [ ] প্রতিদিনের triage-এর জন্য scheduled job
- [ ] প্রতি রানের trace আর খরচ লগ

**স্ট্রেচ:** একটা Slack bot, যে mention পেলে thread-এ উত্তর দেয়।

**Done মানে:** এক সপ্তাহ নিজের একটা repo-তে চালু রাখো। কোনো ডুপ্লিকেট comment নেই, আর ব্যর্থ job নিজে নিজে retry হয়েছে। **Platform:** প্রতিটা job রান gateway দিয়ে চলে আর Langfuse-এ trace হয়। Job ব্যর্থ হলে বা dead-letter queue-তে গেলে alert আসে।

## এজেন্ট ৮: Mini Coding Agent — agent harness (সপ্তাহ ২০–২২)

**কী বানাবে:** Claude Code-এর ছোট সংস্করণ। একটা CLI এজেন্ট যে একটা repo পড়ে, ফাইল এডিট করে, sandbox-এ টেস্ট চালায়, আর ফেইল করা টেস্ট ঠিক করে।

এটাই "পুরো এজেন্ট" বোঝার প্রজেক্ট: লম্বা কাজ, অনেক ধাপ, নিজের কাজ নিজে যাচাই।

**কী শিখবে:**

- Agent harness কী: loop + tools + context management + permissions + sandbox
- ফাইল টুল ডিজাইন: read, search (grep/glob), str\_replace দিয়ে এডিট (পুরো ফাইল বদলানোর চেয়ে নিরাপদ)
- Sandboxing: Docker বা E2B, network আর ফাইলসিস্টেম সীমা
- Plan → act → verify: টেস্ট চালিয়ে নিজেকে যাচাই, TODO লিস্ট রাখা
- Subagents: আলাদা context-এ খোঁজাখুঁজির কাজ, শুধু ফলাফল ফেরত
- Skills / নির্দেশনার ফাইল (CLAUDE.md, AGENTS.md ধরনের) কীভাবে এজেন্টকে প্রজেক্ট বোঝায়
- Claude Agent SDK দিয়ে একই কাজ করে তুলনা: তোমার harness আর প্রোডাকশন harness-এর পার্থক্য কোথায়

**ফিচার চেকলিস্ট:**

- [ ] ৯টা টুল: read\_file, list, grep, edit, write, run\_command (sandbox-এ), todo, web\_fetch, ask\_user
- [ ] প্রতিটা write/command-এর আগে permission prompt (মোড: ask / auto)
- [ ] Context ভরে এলে auto-compaction
- [ ] একটা "explorer" subagent
- [ ] বেঞ্চমার্ক: ১০টা ছোট বাগ দেওয়া repo, কয়টা এজেন্ট নিজে ঠিক করতে পারলো (pass rate)

**স্ট্রেচ:** একই repo-তে দুটো subagent দিয়ে একসাথে কাজ (আলাদা git worktree-তে)।

**Done মানে:** বেঞ্চমার্কে pass rate, গড় খরচ আর গড় ধাপের সংখ্যা README-তে, আর ৩টা ব্যর্থ রানের বিশ্লেষণ। **Platform:** বেঞ্চমার্কের প্রতিটা রান gateway দিয়ে চলে, আর trace-এ প্রতিটা ধাপ ও টুল কল দেখা যায়। ব্যর্থ রানের বিশ্লেষণ এই trace থেকেই করবে।

## এজেন্ট ৯: Browser Agent — browser use ও computer use (সপ্তাহ ২৩–২৪)

**কী বানাবে:** একটা এজেন্ট, যে API ছাড়া ওয়েবসাইটে কাজ করে। লক্ষ্য দিলে সাইটে ঢুকে খোঁজে, ফর্ম পূরণ করে, তথ্য বের করে আনে।

**কী শিখবে:**

- দুই পদ্ধতি: DOM/accessibility tree দিয়ে browser use (Playwright, Stagehand) আর screenshot দেখে ক্লিক করা computer use
- কখন deterministic Playwright কোড, কখন AI স্টেপ; দুটো মিশিয়ে ব্যবহার
- Reliability: পেজ বদলানো, পপআপ, লোডিং; প্রতিটা স্টেপের পরে verification
- Security: ওয়েবপেজের লেখা দিয়ে indirect prompt injection, submit বা payment-এর আগে অনুমোদন, password কখনো model-কে না দেখানো
- Playwright MCP দিয়ে তোমার চ্যাট এজেন্টকে browser দেওয়া

**ফিচার চেকলিস্ট:**

- [ ] Stagehand (TypeScript) দিয়ে ৩টা কাজ: সার্চ, ফর্ম পূরণ, টেবিল extract
- [ ] একই কাজ Browser Use (Python) দিয়ে, দুটোর তুলনা
- [ ] Submit বা payment-এর আগে human approval
- [ ] প্রতিটা স্টেপের screenshot লগ, UI-তে রিপ্লে ভিউ
- [ ] ২০টা কাজের ছোট বেঞ্চমার্ক, success rate
- [ ] লুকানো injection লেখা সহ একটা টেস্ট পেজ বানাও, এজেন্ট ধরতে পারে কিনা দেখো

**স্ট্রেচ:** Claude বা OpenAI-এর computer-use টুল দিয়ে sandbox VM-এর একটা ডেস্কটপ অ্যাপে কাজ।

**Done মানে:** README-তে success rate, গড় স্টেপ আর খরচ; আর injection টেস্টের ফলাফল। **Platform:** সব কল gateway দিয়ে যায়, আর প্রতিটা স্টেপের screenshot trace-এর সাথে যুক্ত থাকে।

## এজেন্ট ১০: Deep Research Team — multi-agent orchestration (সপ্তাহ ২৫–২৭)

**কী বানাবে:** একটা প্রশ্ন দিলে ১০–২০ মিনিট কাজ করে সোর্সসহ রিপোর্ট দেয় এমন একটা সিস্টেম। Orchestrator পরিকল্পনা করে, কয়েকটা researcher এজেন্ট একসাথে খোঁজে, writer লেখে, critic যাচাই করে।

**কী শিখবে:**

- Workflow বনাম agent: কখন নির্দিষ্ট ধাপের কোড ভালো, কখন স্বাধীন এজেন্ট
- ৫টা ক্লাসিক প্যাটার্ন: prompt chaining, routing, parallelization, orchestrator-workers, evaluator-optimizer
- Handoff আর "agent as tool" এর পার্থক্য
- Multi-agent-এর খরচ: টোকেন কয়েক গুণ বাড়ে, তাই দরকার না হলে এক এজেন্টই ভালো
- এজেন্টদের মধ্যে context ভাগ করা, ফলাফল সংক্ষিপ্ত করে ফেরত দেওয়া
- A2A (Agent2Agent) প্রোটোকল: আলাদা সিস্টেমের এজেন্টের মধ্যে কথা (MCP হলো এজেন্ট→টুল, A2A হলো এজেন্ট→এজেন্ট)
- একটা দ্বিতীয় framework শেখা: OpenAI Agents SDK (handoff-কেন্দ্রিক) অথবা LangGraph-এ subgraph

**ফিচার চেকলিস্ট:**

- [ ] প্রথমে single-agent baseline, তারপর multi-agent; দুটোর মান, খরচ, সময়ের তুলনা
- [ ] Researcher এজেন্টরা parallel চলবে
- [ ] UI-তে লাইভ দেখাও কোন এজেন্ট কী করছে (agent trace view)
- [ ] Critic এজেন্ট citation যাচাই করবে, ভুল হলে ফেরত পাঠাবে
- [ ] প্রতি রানে খরচের সীমা (budget), পেরোলে থামবে

**Done মানে:** README-তে স্পষ্ট উত্তর: এই কাজে multi-agent আসলে কতটা ভালো করলো, কত খরচে। "কখন multi-agent ব্যবহার করবে না" বলতে পারাটা ইন্টারভিউতে বড় সিগনাল। **Platform:** প্রতিটা sub-agent আলাদা span হিসেবে একই trace-এর ভেতরে থাকে, আর খরচের বাজেট gateway-র বাজেট সীমার সাথে মিলে কাজ করে।

## এজেন্ট ১১: Production Hardening — evals, observability, guardrails (সপ্তাহ ২৮–৩০, Python)

**কী বানাবে:** নতুন এজেন্ট না। এজেন্ট ৩, ৪ বা ১০-কে প্রোডাকশন-লেভেলে নিয়ে যাও: প্রতিটা রান ট্রেস করা যায়, প্রতিটা পরিবর্তন eval পাস করলে তবেই merge, আক্রমণ ঠেকানোর ব্যবস্থা আছে। এই প্রজেক্টটাই "ডেমো বানায়" আর "প্রোডাকশনে চালায়" এর পার্থক্য দেখায়।

**কী শিখবে:**

- Observability: trace, span, টুল কল লগ; OpenTelemetry-ভিত্তিক ট্রেসিং (Langfuse ওপেন-সোর্স, নিজে হোস্ট করা যায়)
- Eval-এর ধরন: offline (dataset), online (লাইভ ট্রাফিকে স্কোর), code-based check, LLM-as-judge, human review
- **Trajectory eval:** শুধু শেষ উত্তর না, এজেন্ট ঠিক টুল ঠিক ক্রমে ডেকেছে কিনা
- Error analysis: ১০০টা trace পড়ে ফেইলুরের ধরন ভাগ করা, তারপর সেই অনুযায়ী eval লেখা
- LLM-as-judge-কে মানুষের রেটিংয়ের সাথে মিলিয়ে যাচাই (judge-এরও eval লাগে)
- **Synthetic data ও user simulation:** একটা LLM-কে ইউজার সাজিয়ে শত শত multi-turn কথোপকথন চালিয়ে eval করা
- **Prompt versioning:** prompt-কে কোডের মতো version করা, A/B test, rollback
- Security: OWASP Top 10 for LLM Applications, prompt injection (direct আর indirect), data exfiltration, PII redaction, red teaming
- Data privacy: লগে কী রাখবে, কতদিন রাখবে, ইউজারের ডেটা মুছে ফেলার ব্যবস্থা
- খরচ আর latency: model routing (সহজ কাজে ছোট মডেল), caching, batching, rate limit
- **Platform Layer-এর উন্নত রূপ:**
    - Online eval sampling: লাইভ ট্রাফিকের একটা অংশ (যেমন ৫–১০% trace) স্বয়ংক্রিয়ভাবে LLM-as-judge দিয়ে স্কোর করা
    - Drift detection: input-এর ধরন আর স্কোরের বণ্টন সময়ের সাথে বদলাচ্ছে কিনা, সপ্তাহে সপ্তাহে তুলনা করা
    - Alert tuning: false alarm কমানো। কোথায় fixed থ্রেশহোল্ড আর কোথায় baseline-ভিত্তিক alert, সমস্যা কতক্ষণ থাকলে alert যাবে, কে পাবে, আর প্রতিটা alert-এর runbook

**ফিচার চেকলিস্ট:**

- [ ] Langfuse (বা সমমানের) দিয়ে পুরো ট্রেসিং
- [ ] ১০০+ কেসের eval suite, ফেইলুর ক্যাটাগরি অনুযায়ী ভাগ করা
- [ ] User simulator দিয়ে ২০০+ synthetic কথোপকথন বানিয়ে eval set বড় করো
- [ ] Prompt-গুলো আলাদা ফাইলে version সহ, প্রতিটা version-এর eval স্কোর লগ
- [ ] GitHub Actions-এ CI gate: স্কোর থ্রেশহোল্ডের নিচে নামলে PR ব্লক
- [ ] Promptfoo দিয়ে red-team রান, পাওয়া দুর্বলতা ঠিক করো
- [ ] Input/output guardrails (injection ডিটেকশন, PII মাস্কিং)
- [ ] খরচ ড্যাশবোর্ড: প্রতি রিকোয়েস্টে খরচ, p95 latency
- [ ] Trace থেকে ভালো উদাহরণ বেছে এজেন্ট ১৩-এর ট্রেনিং ডেটা হিসেবে আলাদা করে রাখো
- [ ] Online eval sampling: লাইভ trace-এর একটা অংশ স্বয়ংক্রিয়ভাবে স্কোর হবে, আর ড্যাশবোর্ডে চলমান মান দেখা যাবে
- [ ] Drift detection: সাপ্তাহিক রিপোর্টে input টপিক আর স্কোরের বণ্টন আগের সপ্তাহের সাথে তুলনা
- [ ] Platform-এর পুরনো alert tune করো: এক মাসের false alarm গুনে থ্রেশহোল্ড ঠিক করো, আর প্রতিটা alert-এর runbook লেখো

**Done মানে:** একটা পোস্ট-মর্টেম স্টাইলের লেখা: কোন ফেইলুর পেয়েছো, কী পরিবর্তন করেছো, স্কোর কত থেকে কত হলো, খরচ কত কমলো। **Platform:** online eval, drift detection আর tune করা alert কেন্দ্রীয় platform-এ চালু, আর সব প্রজেক্ট সেগুলো পায়।

## এজেন্ট ১২: Voice Agent — realtime (সপ্তাহ ৩১–৩২, Python)

**কী বানাবে:** একটা এজেন্ট, যার সাথে ব্রাউজারে বা ফোনে কথা বলা যায়। যেমন appointment booking বা support এজেন্ট, যে আগের টুল আর RAG ব্যবহার করে।

**কী শিখবে:**

- দুই আর্কিটেকচার: pipeline (STT → LLM → TTS) আর speech-to-speech realtime model
- Latency বাজেট: প্রতিটা ধাপে কত ms লাগছে, আর কথার উত্তর প্রায় ১ সেকেন্ডের মধ্যে কেন দরকার
- Turn detection, VAD, interruption (ইউজার মাঝপথে কথা বললে থামা)
- WebRTC কেন লাগে; telephony (SIP) মৌলিক ধারণা
- ভয়েসের জন্য prompt: ছোট উত্তর, সংখ্যা ও তারিখ পড়ে শোনানো, বাংলা-ইংরেজি মিশ্রণ
- Voice eval: simulated caller দিয়ে টেস্ট

**ফিচার চেকলিস্ট:**

- [ ] LiveKit Agents দিয়ে ব্রাউজার-ভিত্তিক ভয়েস এজেন্ট
- [ ] Pipecat দিয়ে একই এজেন্টের ছোট সংস্করণ, দুটোর তুলনা
- [ ] Interruption ঠিকমতো কাজ করে
- [ ] কমপক্ষে ২টা টুল (যেমন ক্যালেন্ডার চেক, বুকিং)
- [ ] প্রতিটা ধাপের latency মেপে ড্যাশবোর্ডে দেখাও

**স্ট্রেচ:** ফোন নম্বরে কল রিসিভ (SIP), আর বাংলা STT/TTS-এর মান পরীক্ষা।

**Done মানে:** README-তে end-to-end latency (p50/p95), আর ১০টা simulated কলের eval রেজাল্ট। **Platform:** LLM কল gateway দিয়ে যায়, আর প্রতিটা ধাপের (STT, LLM, TTS) latency কেন্দ্রীয় ড্যাশবোর্ডে থাকে।

## এজেন্ট ১৩: Local LLM ও Fine-tuned Small Model — লোকাল সার্ভিং আর কখন fine-tune করবে (সপ্তাহ ৩৩–৩৫, Python)

**কী বানাবে:** তোমার এজেন্টের একটা ছোট কাজ (যেমন routing, intent classification বা structured extraction) বড় মডেল থেকে ছোট একটা ওপেন মডেলে সরাবে। এজেন্ট ১১-এর trace আর eval set এখানে ট্রেনিং ও টেস্ট ডেটা হবে। সাথে নিজের মেশিনে মডেল চালানো আর fine-tune করার একটা পুরো, আবার চালানো যায় এমন পাইপলাইন বানাবে। এজেন্ট ১৪ (ক্লোন) আর ১৫ (on-device) সরাসরি এটা ব্যবহার করবে।

**কী শিখবে:**

- কখন fine-tune, কখন prompt বা RAG-ই যথেষ্ট: সিদ্ধান্ত নেওয়ার নিয়ম
- SFT, LoRA/QLoRA, distillation (বড় মডেলের output দিয়ে ছোট মডেল শেখানো)
- ডেটা প্রস্তুতি: পরিষ্কার করা, duplicate বাদ, train/test ভাগ, leakage এড়ানো
- Preference tuning (DPO) আর embedding fine-tuning-এর ধারণা
- লোকাল সার্ভিং: Ollama বা vLLM, quantization
- **তিনটা লোকাল রানটাইম, কখন কোনটা:**
    - llama.cpp: ভিত্তি, GGUF ফরম্যাট। CPU, Apple Metal আর GPU-তে চলে, আর `llama-server` দিয়ে OpenAI-compatible API দেয়
    - Ollama: llama.cpp-এর উপর সহজ মোড়ক। Modelfile দিয়ে নিজের মডেল বা adapter লোড করা যায়
    - vLLM: GPU সার্ভারে একসাথে অনেক রিকোয়েস্ট সামলায় (PagedAttention, continuous batching), আর একই বেস মডেলের উপর একাধিক LoRA adapter সার্ভ করতে পারে
- **Quantization গভীরে:** GGUF-এর Q8_0, Q5_K_M, Q4_K_M-এর মতো লেভেল। bit কমালে RAM কত কমে আর মান কত পড়ে, সেটা নিজে মেপে দেখবে। মেমরি হিসাব: প্যারামিটার × প্রতি প্যারামিটারের bytes + KV cache
- **LoRA বনাম QLoRA ভেতর থেকে:**
    - rank (r), alpha, target modules আর learning rate কী করে
    - QLoRA-তে বেস মডেল 4-bit-এ থাকে আর adapter ট্রেন হয় বেশি precision-এ, তাই মেমরি কম লাগে
    - Adapter আলাদা রাখা বনাম বেস মডেলে merge করা: কখন কোনটা
- **ট্রেন থেকে সার্ভ পর্যন্ত পাইপলাইন:** Unsloth/PEFT-এ ট্রেন → adapter merge → GGUF export → Ollama-তে লোড (`ollama create`) → platform gateway দিয়ে route
- প্রতিটা quantization লেভেল আর প্রতিটা LoRA রান একই eval set-এ স্কোর করা, যাতে সিদ্ধান্ত সংখ্যা দিয়ে নেওয়া যায়

**ফিচার চেকলিস্ট:**

- [ ] বেসলাইন: বড় মডেল + prompt-এর স্কোর, খরচ আর latency
- [ ] ১–৫ হাজার উদাহরণের ডেটাসেট (trace + synthetic)
- [ ] ছোট ওপেন মডেলে LoRA fine-tune (Unsloth বা Hugging Face PEFT, Colab বা ভাড়া GPU-তে)
- [ ] একই eval set-এ দুটোর তুলনা
- [ ] এজেন্টে router হিসেবে বসাও: সহজ কাজ ছোট মডেলে, কঠিন কাজ বড় মডেলে
- [ ] একই ছোট মডেল llama.cpp, Ollama আর vLLM-এ (vLLM ভাড়া GPU-তে) চালাও। tokens/sec, প্রথম টোকেন আসার সময় আর মেমরির টেবিল বানাও
- [ ] ৩টা quantization লেভেলে (যেমন Q8_0, Q5_K_M, Q4_K_M) মান, আকার আর গতির তুলনা
- [ ] LoRA আর QLoRA দুইভাবে ট্রেন করো। rank বদলে (যেমন ৮, ১৬, ৬৪) কমপক্ষে ৩টা রান, প্রতিটার eval স্কোর লগ
- [ ] Fine-tuned মডেল GGUF-এ export করে Ollama-তে চালাও, আর platform gateway দিয়ে route করো
- [ ] ট্রেন → export → সার্ভ পুরো পাইপলাইন একটা স্ক্রিপ্টে রাখো, যাতে এজেন্ট ১৪-এ শুধু ডেটা বদলে আবার চালানো যায়

**স্ট্রেচ:** vLLM-এ একই বেস মডেলের উপর একাধিক LoRA adapter একসাথে সার্ভ করা।

**Done মানে:** README-তে মান, খরচ আর latency-এর টেবিল (বড় মডেল বনাম fine-tuned ছোট মডেল), আর কোনটা রাখবে সেই সিদ্ধান্ত। সাথে runtime তুলনার টেবিল (llama.cpp / Ollama / vLLM), আর quantization লেভেল অনুযায়ী মানের টেবিল। **Platform:** লোকাল মডেলও gateway দিয়ে route হয়, আর ড্যাশবোর্ডে লোকাল বনাম cloud কলের খরচ ও latency পাশাপাশি দেখা যায়।

## এজেন্ট ১৪: My Clone — নিজের ডেটা দিয়ে নিজের মতো রিপ্লাই (সপ্তাহ ৩৬–৩৮, Python)

**কী বানাবে:** তোমার নিজের চ্যাট, ইমেইল আর পোস্ট থেকে শেখা একটা ক্লোন, যে কারো মেসেজের উত্তর তোমার স্টাইলে খসড়া করে দেয়। খসড়া শুধু তোমাকে দেখায়, পাঠানোর সিদ্ধান্ত সবসময় তোমার। তিনটা পদ্ধতি পাশাপাশি বানিয়ে সংখ্যা দিয়ে তুলনা করবে।

**কী শিখবে:**

- **নিজের ডেটা export:** প্রতিটা প্ল্যাটফর্মের নিজস্ব export অপশন (যেমন ইমেইলের জন্য Google Takeout)। প্রতিটার ফরম্যাট আলাদা, তাই সব ডেটা একটা সাধারণ স্কিমায় আনবে।
- **ডেটা পরিষ্কার করা:** system message, মিডিয়া placeholder, forward করা লেখা আর duplicate বাদ দেবে। বাংলা-ইংরেজি-বাংলিশ মিশ্রণ যেমন আছে তেমন রাখবে, কারণ সেটাই তোমার স্টাইল।
- **PII মোছা:** ফোন নম্বর, ইমেইল, ঠিকানা আর অ্যাকাউন্ট নম্বর regex + NER দিয়ে মাস্ক করবে। অন্য মানুষের নাম placeholder দিয়ে বদলাবে।
- **"অন্যজনের মেসেজ → আমার উত্তর" জোড়া বানানো:**
    - একটানা কয়েকটা মেসেজ এক turn হিসেবে জোড়া লাগানো
    - আগের কতটা context রাখবে
    - সময়ের ব্যবধান বেশি হলে নতুন কথোপকথন হিসেবে ধরা
- **তিন পদ্ধতি:**
    1. Prompt + few-shot: একটা style গাইড (দৈর্ঘ্য, ইমোজি, ভাষার মিশ্রণ, সম্বোধন) আর কয়েকটা বাছাই করা উদাহরণ
    2. RAG: নতুন মেসেজের মতো আগের মেসেজ আর তাতে তোমার আসল উত্তর embedding দিয়ে খুঁজে এনে few-shot হিসেবে দেওয়া
    3. LoRA fine-tune: এজেন্ট ১৩-এর পাইপলাইনে এই জোড়াগুলো দিয়ে ছোট ওপেন মডেল ট্রেন করা
- **Style আর তথ্য আলাদা জিনিস:** fine-tune স্টাইল শেখায়, কিন্তু তথ্য বানিয়ে বলতে পারে (যেমন তুমি কাল কোথায় যাবে)। তথ্য আসা উচিত RAG থেকে, নয়তো উত্তর হবে "জানি না"।
- **Eval:**
    - Blind test: বন্ধুদের অনুমতি নিয়ে আসল উত্তর আর ক্লোনের উত্তর মিশিয়ে দেখাও। তারা কতবার আলাদা করে চিনতে পারে, সেটা মাপো
    - Style মিল: দৈর্ঘ্য, ইমোজির হার, বাংলা/ইংরেজির অনুপাতের মতো মাপা যায় এমন ফিচার, সাথে LLM-as-judge-এর style স্কোর
    - তথ্য বানানো ধরা: ক্লোনের উত্তরে এমন দাবি (তারিখ, জায়গা, প্রতিশ্রুতি) যা ডেটায় নেই, সেগুলো judge দিয়ে চিহ্নিত করা
- **গোপনীয়তা ও নৈতিকতা:**
    - সব প্রসেসিং আর মডেল লোকালে চলবে। কোনো ব্যক্তিগত ডেটা ক্লাউড API-তে যাবে না। ক্লাউড মডেল লাগলে শুধু synthetic বা PII মোছা ডেটায়
    - চ্যাটে থাকা অন্যদের মেসেজ তাদের ডেটা। সেগুলো শুধু context হিসেবে ব্যবহার হবে, PII মোছা অবস্থায়। তাদের মেসেজ দিয়ে তাদের মতো ক্লোন বানানো যাবে না, আর repo বা ডেমোতে কখনো আসল ডেটা থাকবে না
    - ক্লোন নিজে থেকে কাউকে মেসেজ পাঠাবে না। কোনো send টুলই থাকবে না, শুধু খসড়া
    - ডেটা থাকবে এনক্রিপ্টেড ফোল্ডারে, আর কাজ শেষে কাঁচা export মুছে ফেলবে

**ফিচার চেকলিস্ট:**

- [ ] কমপক্ষে ২টা সোর্সের export একই স্কিমায় আনার ingestion পাইপলাইন
- [ ] PII মোছার স্ক্রিপ্ট আর তার টেস্ট: জানা PII-সহ নমুনা দিয়ে কতটা ধরা পড়ে (recall) মাপো
- [ ] কমপক্ষে ১,০০০ পরিষ্কার "মেসেজ → উত্তর" জোড়া। train/test ভাগ হবে সময় অনুযায়ী, যাতে leakage না হয়
- [ ] তিন পদ্ধতি একই interface-এর পেছনে, ড্রপডাউন দিয়ে বদলানো যায়
- [ ] Eval: style স্কোর, hallucination হার, আর কমপক্ষে ৫০টা মেসেজের blind test
- [ ] ছোট লোকাল UI: মেসেজ পেস্ট করলে ৩টা খসড়া আর কপি বাটন। কোনো send বাটন নেই
- [ ] README-তে "Privacy" সেকশন: কোন ডেটা কোথায় থাকে, কী মোছা হয়, আর কী কখনো বাইরে যায় না

**স্ট্রেচ:** প্রশ্ন তথ্যনির্ভর হলে ক্লোন খসড়ার বদলে "এটা তুমি নিজে উত্তর দাও" ফ্ল্যাগ দেবে। আর সময়ের সাথে স্টাইল বদলালে পুরনো আর নতুন মেসেজের মধ্যে কোনটাকে বেশি গুরুত্ব দেওয়া উচিত, সেটা পরীক্ষা করবে।

**Done মানে:** README-তে তিন পদ্ধতির টেবিল থাকবে: style স্কোর, blind test-এ কত % ধরা পড়লো, hallucination হার, খরচ আর latency। সাথে কোনটা রাখলে আর কেন, সেই সিদ্ধান্ত। Repo-তে কোনো আসল ব্যক্তিগত ডেটা থাকবে না, ডেমো চলবে শুধু synthetic ডেটায়। **Platform:** gateway আর Langfuse লোকালে self-hosted থাকবে, কোনো trace ক্লাউডে যাবে না, আর trace-এ PII মোছা অবস্থায় জমা হবে।

## এজেন্ট ১৫: On-device LLM — ব্রাউজার আর মোবাইলে (সপ্তাহ ৩৯–৪০, TypeScript + মোবাইল)

**কী বানাবে:** সার্ভার ছাড়া ডিভাইসেই চলা LLM, প্রথমে ব্রাউজারে (WebGPU), তারপর ফোনে। শেষ লক্ষ্য হলো এজেন্ট ১৪-এর ক্লোন ফোনে offline চালানো। সাথে একটা hybrid router, যে কাজ কঠিন হলে ইউজারের অনুমতি নিয়ে cloud-এ পাঠায়।

**কী শিখবে:**

- **ব্রাউজারে মডেল চালানো:**
    - WebLLM (MLC-এর): WebGPU দিয়ে পুরো LLM ব্রাউজারে চালায়, OpenAI-ধাঁচের API দেয়
    - Transformers.js (Hugging Face-এর): v4-এ নতুন WebGPU runtime এসেছে। ছোট মডেল, embedding আর classification-এর জন্য ভালো

    WebGPU সব ব্রাউজারে সমানভাবে চলে না। Chrome আর Edge-এ স্থিতিশীল, অন্য ব্রাউজারে সাপোর্ট যাচাই করে fallback রাখতে হবে।
- মডেল Web Worker-এ চালানো যাতে UI আটকে না যায়, আর মডেল ফাইল ক্যাশ করা, কারণ প্রথম ডাউনলোড বড় হয়।
- **ফোনে মডেল চালানো:**
    - llama.cpp: GGUF ফরম্যাট। iOS-এ Metal দিয়ে চলে, আর Android-এর জন্য উদাহরণ প্রজেক্ট আছে
    - MLC LLM: মডেলকে ডিভাইসের জন্য compile করে। iOS, Android আর ওয়েবে চলে
    - Google LiteRT-LM: Android-এ GPU/NPU ব্যবহার করে
- **প্ল্যাটফর্মের নিজস্ব মডেল API:**
    - Apple-এর Foundation Models framework: Swift API, on-device মডেল, `@Generable` দিয়ে structured output, আর tool calling
    - Android-এ ML Kit GenAI Prompt API (Gemini Nano)

    এগুলোতে নিজের fine-tuned মডেল লোড করা যায় না, কিন্তু আলাদা ডাউনলোড ছাড়াই পাওয়া যায়। ডিভাইস সাপোর্ট সীমিত, তাই অফিসিয়াল ডকে যাচাই করে নেবে।
- **মোবাইলের জন্য quantization:** GGUF 4-bit (যেমন Q4_K_M)। মডেলের আকার বনাম ফোনের RAM হিসাব করবে, মনে রেখে যে RAM-এর বড় অংশ OS আর অন্য অ্যাপ নেয়।
- **ডিভাইসের সীমা মাপা:** RAM, ব্যাটারি খরচ, গরম হলে গতি কমে যাওয়া (thermal throttling), tokens/sec, প্রথম টোকেন আসার সময় আর মডেল ডাউনলোডের আকার।
- **On-device বনাম cloud hybrid routing:**
    - গোপনীয়, ছোট আর offline কাজ ডিভাইসে
    - কঠিন কাজ আর লম্বা context cloud-এ
    - নেটওয়ার্ক না থাকলে কী হবে, সেটা আগে থেকে ঠিক করা
    - Cloud-এ পাঠানোর আগে ইউজারের অনুমতি নেওয়া

**ফিচার চেকলিস্ট:**

- [ ] ব্রাউজারে WebLLM দিয়ে চ্যাট, Web Worker-এ, মডেল ক্যাশসহ। WebGPU না থাকলে স্পষ্ট বার্তা দেখাবে বা ছোট মডেলে চলে যাবে
- [ ] Transformers.js দিয়ে ব্রাউজারেই embedding, যাতে ক্লোনের RAG খোঁজও ডিভাইসে হয়
- [ ] এজেন্ট ১৪-এর fine-tuned মডেল 4-bit GGUF-এ নিয়ে ফোনে llama.cpp বা MLC LLM দিয়ে offline চালাও। React Native বা নেটিভ উদাহরণ অ্যাপ থেকে শুরু করতে পারো
- [ ] Apple Foundation Models বা Gemini Nano (যেটা তোমার ফোনে চলে) দিয়ে একই কাজ করো, আর নিজের fine-tuned মডেলের সাথে মানের তুলনা করো
- [ ] Hybrid router: আগে ডিভাইসের মডেল। আত্মবিশ্বাস কম বা কাজ কঠিন হলে অনুমতি নিয়ে platform gateway দিয়ে cloud-এ
- [ ] ২–৩টা ডিভাইস বা ব্রাউজারে বেঞ্চমার্ক টেবিল: tokens/sec, প্রথম টোকেনের সময়, RAM, আর ১০ মিনিট চালালে ব্যাটারি খরচ
- [ ] Airplane mode-এ পুরো ক্লোনের ডেমো

**স্ট্রেচ:** ক্লোনকে PWA বানানো, যাতে ব্রাউজার থেকে ইনস্টল করে offline ব্যবহার করা যায়।

**Done মানে:** ফোন airplane mode-এ থাকা অবস্থায় ক্লোন খসড়া দেয়, আর তার ভিডিও প্রমাণ আছে। README-তে ডিভাইস বেঞ্চমার্ক টেবিল আর on-device বনাম cloud-এর মান, খরচ ও latency-এর তুলনা থাকবে। Hybrid router কখন cloud-এ পাঠায়, সেটা লগ আর eval দিয়ে দেখানো থাকবে। **Platform:** offline রানের trace লোকালে জমা হয়। অনলাইনে এলে ইউজার চাইলে সেগুলো PII ছাড়া কেন্দ্রীয় Langfuse-এ sync হয়, আর cloud fallback কল gateway দিয়ে যায়।

## Capstone: নিজের Claude-এর মতো চ্যাট অ্যাপ (সপ্তাহ ৪১–৪৪)

আগের ১৫টা এজেন্ট আর Platform Layer-এর অংশগুলো এক অ্যাপে জোড়া লাগাও। এটাই তোমার পোর্টফোলিওর মূল টুকরো, আর তুমি যে "Claude-এর মতো পুরোপুরি কাজ করবে" বলেছিলে সেটাই।

**কোন অংশ কোথা থেকে আসবে:**

| ফিচার | উৎস |
| --- | --- |
| Streaming chat, কথোপকথন সেভ, model switcher | এজেন্ট ১ |
| Web search + citation, generative UI | এজেন্ট ২ |
| Projects / ফাইল আপলোড করে তার উপর চ্যাট | এজেন্ট ৩ |
| ডেটার প্রশ্ন, টেবিল আর চার্ট | এজেন্ট ৪ |
| Connectors (যেকোনো MCP server) | এজেন্ট ৫ |
| Memory, অনুমোদন চাওয়া | এজেন্ট ৬ |
| Scheduled কাজ ও background job | এজেন্ট ৭ |
| Code execution sandbox | এজেন্ট ৮ |
| Browser দিয়ে কাজ | এজেন্ট ৯ |
| Deep research মোড | এজেন্ট ১০ |
| Tracing, eval, guardrails | এজেন্ট ১১ |
| Voice mode | এজেন্ট ১২ |
| সহজ কাজে নিজস্ব সস্তা মডেল (router) | এজেন্ট ১৩ |
| "আমার স্টাইলে খসড়া" মোড (ব্যক্তিগত ক্লোন, লোকালে) | এজেন্ট ১৪ |
| Offline / on-device মোড, on-device বনাম cloud hybrid routing | এজেন্ট ১৫ |
| LLM gateway, কেন্দ্রীয় ড্যাশবোর্ড, alert, 👍/👎 feedback loop | Platform Layer |

**নতুন যা যোগ করবে:**

- [ ] **Artifacts:** এজেন্ট HTML/React কোড লিখলে পাশে sandboxed iframe-এ লাইভ প্রিভিউ (তোমার ফ্রন্টএন্ড + security দক্ষতা এখানে সবচেয়ে বেশি দেখানো যায়)
- [ ] একটা অ্যাপেই কয়েকটা বিশেষ এজেন্ট (যেমন "Code reviewer", "Data analyst"), প্রতিটার নিজস্ব টুল আর নির্দেশনা
- [ ] Multi-user, auth, প্রতি ব্যবহারকারীর খরচের সীমা

**Done মানে:** পাবলিক URL, ৪–৫ মিনিটের ডেমো ভিডিও, architecture ডায়াগ্রাম, আর eval রিপোর্ট। ইন্টারভিউতে এই একটা অ্যাপ দিয়েই ৩০ মিনিট কথা বলতে পারবে। **Platform:** পুরো অ্যাপ Platform Layer-এর উপর চলে, আর multi-user খরচের সীমা gateway-র virtual key আর বাজেট দিয়ে প্রয়োগ হয়।

## চাকরির প্রস্তুতি: পোর্টফোলিও ও ইন্টারভিউ

তোমার সবচেয়ে শক্ত অবস্থান হলো সিনিয়র ফ্রন্টএন্ড + এজেন্ট বানানোর অভিজ্ঞতা। এই মিশ্রণ খুব কম মানুষের আছে, তাই সেটা সামনে রাখো।

**টার্গেট রোল:** AI Engineer, Applied AI Engineer, Agent Engineer, AI Product Engineer, Full-stack AI Engineer। শেষের দুটো তোমার ব্যাকগ্রাউন্ডের সাথে সবচেয়ে মেলে।

**পোর্টফোলিওতে যা থাকবে:**

- [ ] Capstone + আরও ২টা সেরা এজেন্ট (সম্ভবত ৪ আর ৮), প্রতিটাতে eval সংখ্যা
- [ ] নিজের একটা MCP server পাবলিক করো (npm-এ), অন্যরা ব্যবহার করলে সেটাই প্রমাণ
- [ ] ১৫টা ব্লগ পোস্ট (প্রতি এজেন্টে একটা) আর Platform Layer নিয়ে একটা: "কী ভাঙলো, কীভাবে মাপলাম, কী ঠিক করলাম"
- [ ] Platform ড্যাশবোর্ডের স্ক্রিনশট বা পাবলিক read-only ভিউ: সব এজেন্টের খরচ, latency আর মান এক জায়গায়। এটাই "আমি প্রোডাকশনে চালাই"-এর প্রমাণ
- [ ] ক্লোন আর on-device ডেমো ভিডিও (শুধু synthetic ডেটা দিয়ে), সাথে privacy ডিজাইনের ছোট লেখা
- [ ] কোনো ওপেন-সোর্স এজেন্ট framework বা MCP SDK-এ অন্তত ২–৩টা PR

**ইন্টারভিউতে যা আসে, প্রস্তুতি নিও:**

1. **Agent system design:** "একটা customer support এজেন্ট ডিজাইন করো"। কভার করবে: টুল, RAG, escalation, eval, খরচ, ফেইলুর মোড
2. **RAG system design:** ১০ লাখ ডকুমেন্ট, permission-aware retrieval, freshness
3. **Eval প্রশ্ন:** "তুমি কীভাবে জানবে নতুন prompt আগেরটার চেয়ে ভালো?"
4. **Live coding:** ৩০–৪৫ মিনিটে framework ছাড়া tool-calling loop লেখা (এজেন্ট ২ এই কারণেই)
5. **Trade-off প্রশ্ন:** workflow বনাম agent, single বনাম multi-agent, fine-tuning বনাম RAG বনাম prompt
6. **Security:** তোমার এজেন্টে indirect prompt injection কীভাবে ঠেকাবে
7. **Voice ও browser agent:** latency কীভাবে কমাবে, ওয়েবপেজ থেকে আসা injection কীভাবে ঠেকাবে
8. **Data agent:** text-to-SQL-এ ভুল সংখ্যা আসা কীভাবে ধরবে আর ঠেকাবে
9. **Platform/LLMOps:** "কয়েকটা টিমের এজেন্টের জন্য LLM gateway আর observability ডিজাইন করো।" কভার করবে: key ম্যানেজমেন্ট, খরচ ভাগ করা, fallback, alert, drift
10. **Local ও on-device:** কখন মডেল ডিভাইসে চালাবে আর কখন cloud-এ, quantization-এ মান কতটা পড়ে, LoRA বনাম পুরো fine-tune
11. **Privacy:** ব্যক্তিগত ডেটা দিয়ে personalization করলে PII আর কথোপকথনে থাকা অন্যদের ডেটা কীভাবে সামলাবে

**তাত্ত্বিক প্রশ্ন:** transformer (Phase 0), fine-tuning ও লোকাল মডেল (এজেন্ট ১৩, ১৪), on-device LLM (এজেন্ট ১৫) আর GraphRAG (এজেন্ট ৩) প্ল্যানেই আছে। তাই "কখন দরকার, কখন না" প্রশ্নে নিজের পরীক্ষার সংখ্যা দিয়ে উত্তর দিতে পারবে।

## রিসোর্স

প্রতিটা এজেন্ট শুরুর আগে সংশ্লিষ্ট লিংক পড়ো। টুলিং দ্রুত বদলায়, তাই পুরনো টিউটোরিয়ালের চেয়ে অফিসিয়াল ডকুমেন্টেশনকে গুরুত্ব দাও।

| রিসোর্স | কোন এজেন্টের জন্য |
| --- | --- |
| [Andrej Karpathy — Let’s build GPT](https://www.youtube.com/watch?v=kCc8FmEb1nY) আর [3Blue1Brown — Neural networks](https://www.3blue1brown.com/topics/neural-networks) | Phase 0 |
| [Anthropic — Building effective agents](https://www.anthropic.com/research/building-effective-agents) | ২, ১০ (workflow প্যাটার্নের মূল লেখা) |
| [Anthropic — Effective context engineering for AI agents](https://www.anthropic.com/engineering/effective-context-engineering-for-ai-agents) | ৬, ৮ |
| [Claude Docs (API, tool use, Agent SDK, computer use)](https://docs.claude.com) | ১, ২, ৮, ৯ |
| [Vercel AI SDK docs](https://ai-sdk.dev/docs) | ১, ২, Capstone |
| [Microsoft GraphRAG](https://microsoft.github.io/graphrag/) | ৩ |
| [Ragas docs](https://docs.ragas.io) | ৩ |
| [MCP specification 2026-07-28](https://modelcontextprotocol.io/specification/2026-07-28) আর [রিলিজ পোস্ট](https://blog.modelcontextprotocol.io/posts/2026-07-28/) | ৫ |
| [LangGraph](https://www.langchain.com/langgraph) | ৬, ১০ |
| [Inngest](https://www.inngest.com) আর [Temporal](https://temporal.io) | ৭ |
| [Playwright](https://playwright.dev), [Stagehand](https://www.stagehand.dev) আর [Browser Use](https://browser-use.com) | ৯ |
| [OpenAI Agents SDK](https://openai.github.io/openai-agents-python/) | ১০ |
| [Framework তুলনা (Speakeasy, নভেম্বর ২০২৬)](https://www.speakeasy.com/blog/ai-agent-framework-comparison) | ১০-এ framework বাছাইয়ের আগে |
| [Hamel Husain — Your AI product needs evals](https://hamel.dev/blog/posts/evals/) | ৩, ১১ |
| [Langfuse](https://langfuse.com) আর [Promptfoo](https://www.promptfoo.dev) | ১১ |
| [OWASP Top 10 for LLM Applications](https://genai.owasp.org/llm-top-10/) | ৫, ৯, ১১ |
| [LiveKit Agents](https://docs.livekit.io/agents/) আর [Pipecat](https://github.com/pipecat-ai/pipecat) | ১২ |
| [Hugging Face PEFT](https://huggingface.co/docs/peft), [Unsloth](https://unsloth.ai) আর [Ollama](https://ollama.com) | ১৩, ১৪ |
| [LiteLLM docs](https://docs.litellm.ai) আর [Vercel AI Gateway — model fallbacks](https://vercel.com/docs/ai-gateway/models-and-providers/model-fallbacks) | Platform |
| [Langfuse — OpenTelemetry](https://langfuse.com/docs/opentelemetry/overview) আর [OpenTelemetry GenAI semantic conventions](https://opentelemetry.io/docs/specs/semconv/gen-ai/) | Platform, ১১ |
| [Docker Compose docs](https://docs.docker.com/compose/) | Platform |
| [llama.cpp](https://github.com/ggml-org/llama.cpp) আর [vLLM docs](https://docs.vllm.ai) | ১৩, ১৪, ১৫ |
| [WebLLM](https://webllm.mlc.ai) আর [Transformers.js v4](https://huggingface.co/blog/transformersjs-v4) | ১৫ |
| [MLC LLM](https://llm.mlc.ai) আর [Google LiteRT-LM](https://developers.google.com/edge/litert-lm/overview) | ১৫ |
| [Apple Foundation Models framework](https://developer.apple.com/foundation-models-framework/) আর [ML Kit GenAI Prompt API (Gemini Nano)](https://android-developers.googleblog.com/2025/10/ml-kit-genai-prompt-api-alpha-release.html) | ১৫ |
| বই: Chip Huyen, *AI Engineering* (O'Reilly, 2025) | পুরো সময় পাশে রাখো |

টুল বাছাইয়ের আগে একটা বিষয় মাথায় রাখো: ২০২৬ সালে কয়েকটা eval প্ল্যাটফর্মের মালিকানা বদলেছে। Langfuse-কে ClickHouse কিনে নিয়েছে, আর Promptfoo-কে OpenAI কিনেছে, তবে দুটোই এখনও ওপেন-সোর্স। তাই কোনো একটা টুলের উপর নির্ভর না করে eval-এর ধারণাগুলো ভালোভাবে শিখো।

Platform আর on-device টুলেও একই সতর্কতা (যাচাই: ডিসেম্বর ২০২৬):

- Langfuse-কে ClickHouse কেনার ঘোষণা ১৬ জানুয়ারি ২০২৬-এ। দুই পক্ষই বলেছে core MIT লাইসেন্সে ওপেন-সোর্স থাকবে আর self-host চলবে।
- কয়েকটা সূত্রের রিপোর্ট অনুযায়ী Portkey gateway-কে Palo Alto Networks কিনেছে (মে ২০২৬)। প্রাথমিক সূত্রে যাচাই করা হয়নি।
- OpenTelemetry-র GenAI semantic conventions এখনো "Development" স্ট্যাটাসে, তাই attribute-এর নাম বদলাতে পারে।
- Transformers.js v4 আর Apple Foundation Models দ্রুত বদলাচ্ছে। শুরুর আগে অফিসিয়াল রিলিজ নোট দেখে নিও।
