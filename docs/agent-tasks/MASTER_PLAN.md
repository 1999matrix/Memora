# Memora — agent coordination master plan

**Last updated:** 2025-12-09 (composer-docs, code inspection only; runtime UNVERIFIED)

## Product truth

| Layer | Location | Stack |
|-------|----------|--------|
| API + workers | `backend-v2/api` | Express, Prisma, BullMQ |
| Optional AI sidecar | `backend-v2/ai-service` | FastAPI (UNVERIFIED in this session) |
| Web app | `frontend` | React, **TypeScript**, Vite, Tailwind v4 |
| Legacy folder | `memora-mvp` | **No `package.json` and no source files.** Empty `src/`, `tests/`, `public/`. Lockfile and sqlite under `data/` |

Supported application path: **`frontend` + `backend-v2`**. Do not treat `memora-mvp` as a deployable server until source is restored.

## Architectural goals (from `backend-v2/ARCHITECTURE.md`)

1. Ingest (upload + connector sync) → extract → chunk → embed (`vector(1536)`) → hybrid retrieval → SSE chat with citations.
2. Async queues: `document-processing`, `connector-sync`, `summary-generation`.
3. Eight `ConnectorType` values in Prisma; **delegating** drivers: live HTTP/SQL when connector `config` has required fields, else **stub** demo sync.
4. Super-admin: dashboard, cost analytics, evaluation runs (LLM-judge / heuristic — not objective benchmarks).

## Workstreams

| Stream | Owner agent | Focus |
|--------|-------------|--------|
| Backend API & workers | composer-backend | OAuth hardening, `pipelineStage` in document metadata, RLS or app-layer isolation, connector token encryption |
| Frontend UX | composer-frontend | Workspace flows, `/admin/evaluation`, design-system compliance |
| Docs & contracts | composer-docs | This tree under `docs/agent-tasks/` and `docs/design/` |
| Review artifacts | grok-review | `docs/agent-reviews/` (out of scope for composer-docs edits) |

## Near-term integration order

1. Local infra: Postgres + Redis (`docker compose` in `backend-v2/` — **not started in this session**).
2. Prisma migrate + API on port **7000**; frontend proxy to API.
3. `AI_PROVIDER` / `OPENAI_API_KEY` / optional `AI_SERVICE_URL` — key **presence unknown** (env not read).
4. Connector live paths: require credentials in JSON `config` (no end-to-end OAuth UI verified).
5. Document pipeline: `metadata.pipelineStage` is written in `document-processing.service.ts`. Processing against a live worker is UNVERIFIED.

## Definition of done (documentation)

- Contracts match `routes.ts` and `schema.prisma`.
- Status fields use: `TODO` | `IN_PROGRESS` | `REVIEW` | `BLOCKED` | `DONE`.
- Anything not executed locally is labeled **UNVERIFIED**.