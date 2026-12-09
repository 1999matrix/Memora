# Architecture review

Reviewer: Grok 4.7. Read-only. Servers were not started. Scope is the code on disk, not a deploy.

Maintained stack, per `backend-v2/README.md`: Express API in `backend-v2/api`, optional Python sidecar in `backend-v2/ai-service`, React TypeScript UI in `frontend`. Nest `backend/` is still a second, runnable copy of the same product. `memora-mvp` is not an application.

## What is actually wired

`backend-v2/api/src/lib/container.ts:106-116` picks the AI client:

- If `AI_SERVICE_URL` is set, every extract / chunk / embed / chat call goes to `HttpAiClient`.
- Otherwise `resolveAiProvider` (`backend-v2/api/src/domain/ai/ai-provider.ts:9-20`) uses OpenAI when `OPENAI_API_KEY` is set, and the stub otherwise. Default provider is `auto` (`backend-v2/api/src/domain/config/configuration.ts:36`).

Retrieval, membership, and citation assembly stay in Node. The Python service does not see the database.

## Duplication (this is not one pipeline)

Three implementations of the same RAG steps exist.

| Step | Nest `backend/` | Express `backend-v2/api` | Python `backend-v2/ai-service` |
|---|---|---|---|
| Chunk 800/100, fake page `index//3+1` | `backend/src/ai/openai-ai.client.ts:129-150` and stub | `backend-v2/api/src/domain/ai/openai-ai.client.ts:128-150` and stub | `ai-service/app/services/chunking.py:1-18` |
| Embed (OpenAI or hash) | `openai-ai.client.ts` / `stub-ai.client.ts` | same paths under `domain/ai/` | `ai-service/app/services/embeddings.py:17-32` |
| Chat prompt | `CHAT_SYSTEM` at `backend/src/ai/openai-ai.client.ts:32-36` | `CHAT_SYSTEM_PROMPT` at `backend-v2/api/src/domain/ai/ai-client.interface.ts:32-38` | one-line prompt at `ai-service/app/services/llm.py:20-36` |
| Hybrid search | `backend/src/modules/retrieval/retrieval.service.ts` | `backend-v2/api/src/domain/modules/retrieval/retrieval.service.ts` | none |
| Golden-set metrics | `backend/src/modules/evaluation/evaluation.service.ts:67-85` | `backend-v2/api/src/domain/modules/evaluation/evaluation.service.ts:67-85` | none |

`backend-v2/README.md:42-48` says v2 domain services are a port of Nest. Spot checks show they are not the same build:

- v2 chat refuses to call the model when retrieval is empty (`backend-v2/api/src/domain/modules/chat/chat.service.ts:166-168`). Nest always calls `chatStream` (`backend/src/modules/chat/chat.service.ts:172-180`).
- v2 system prompt says context is untrusted (`ai-client.interface.ts:36`). Nest `CHAT_SYSTEM` does not.
- v2 citations go through `citationsFromContexts` and keep an excerpt. Nest inlines a slice and drops the excerpt (`backend/src/modules/chat/chat.service.ts:151-158`).

Running both processes against one database would not be a blue/green pair. It would be two products.

`HttpAiClient` (`backend-v2/api/src/domain/ai/http-ai.client.ts:66-71`) does not forward rerank or the Node system prompt. With `AI_SERVICE_URL` set, chat uses `llm.py`, rerank falls back to lexical overlap, and `CHAT_SYSTEM_PROMPT` is dead code. Summaries are implemented by calling that same chat route (`http-ai.client.ts:114-120` onward). That is a second, weaker assistant, not a shared library.

Python `rag.py` is a stateless toolkit: `/extract`, `/chunk`, `/embed`, `/chat/stream`. It has no workspace filter because it has no retrieval. Duplication is the model-facing half (chunk, embed, chat), not the SQL half.

## Nest vs Express

Both trees ship auth, orgs, workspaces, documents, connectors, retrieval, chat, evaluation, and BullMQ workers. Express reimplements Nest guards as `requireAuth` and a hand-built container. There is no shared package. A fix in one tree does not land in the other. That is the architectural defect: two backends, one schema idea, already-drifted chat safety.

## memora-mvp

`memora-mvp/package.json` is missing. No `*.ts`, `*.tsx`, or `*.js` application source was found under `memora-mvp` (only `README.md`, `package-lock.json`, `node_modules/`, and `data/memora.sqlite*`). `memora-mvp/README.md` states `src/`, `tests/`, and `public/` are empty. The MVP app is not buildable. SQLite files are not connected to `backend-v2`.

## Severity

- **P1** — Two backends plus a third chat prompt. Safety behavior already differs (empty-retrieval refusal, untrusted-context rule, citation excerpts). Operating Nest in production would drop the v2 guards.
- **P1** — `AI_SERVICE_URL` silently replaces the Node client. Callers still think they are on `OpenAiAiClient` policy.
- **P2** — Chunking and embedding are copy-pasted instead of one module. Page-number formula is copied in all three places, so the bug cannot be fixed once.
- **P3** — Nest remains documented and `npm start`-able (`backend/package.json`). Nothing in code disables it.

## Not checked

No byte-for-byte diff of every Nest service against `backend-v2/api/src/domain`. No process was started. Worker topology was not load-tested.
