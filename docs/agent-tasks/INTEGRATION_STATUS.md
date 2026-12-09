# Integration status

Statuses: `TODO` | `IN_PROGRESS` | `REVIEW` | `BLOCKED` | `DONE`  
Runtime checks in this session: **none** → default **UNVERIFIED** unless noted.

## Infrastructure

| Integration | Status | Notes |
|-------------|--------|-------|
| Postgres (`docker-compose` service `postgres:17`) | TODO | Compose file present; Docker **not started** here |
| Redis (`redis:8` or `REDIS_URL` / Upstash) | TODO | Required for BullMQ + rate limits |
| API container (`api` / `worker`) | TODO | Dockerfiles exist; not built here |
| Local storage (`STORAGE_ROOT`) | DONE | Code: `local-file.storage` — UNVERIFIED |

## AI providers

| Integration | Status | Notes |
|-------------|--------|-------|
| `AI_PROVIDER=auto` / `openai` / `stub` | DONE | `openai-ai.client`, `stub-ai.client` in code |
| `OPENAI_API_KEY` | UNVERIFIED | Env name in `.env.example`; **value not read** |
| Python `ai-service` (`AI_SERVICE_URL`) | TODO | Optional FastAPI; `HttpAiClient` when set — UNVERIFIED |
| Embeddings `text-embedding-3-small` (1536) | DONE | Config names in `.env.example` |

## Queues (BullMQ)

| Queue | Status | Notes |
|-------|--------|-------|
| `document-processing` | DONE | `DocumentProcessingService` — worker UNVERIFIED |
| `connector-sync` | DONE | Present in architecture — UNVERIFIED |
| `summary-generation` | DONE | `SUMMARY_QUEUE` constant — UNVERIFIED |

## Connectors (8 types)

Registry: every `ConnectorType` → `DelegatingConnectorDriver` (live if `hasLiveConnectorConfig`, else `StubConnectorDriver`).

| Type | Live driver class | Required config keys (live) | Default without config |
|------|-------------------|----------------------------|-------------------------|
| GITHUB | `GithubConnectorDriver` | `token`, `owner`, `repo` | Stub sync |
| POSTGRESQL | `PostgresqlConnectorDriver` | `connectionString`, `sql` | Stub |
| NOTION | `NotionConnectorDriver` | `token`, `databaseId` | Stub |
| SLACK | `SlackConnectorDriver` | `token`, `channelId` | Stub |
| JIRA | `JiraConnectorDriver` | `baseUrl`, `email`, `apiToken` | Stub |
| CONFLUENCE | `ConfluenceConnectorDriver` | `baseUrl`, `email`, `apiToken` | Stub |
| GOOGLE_DRIVE | `GoogleDriveConnectorDriver` | `accessToken`, `folderId` | Stub |
| SHAREPOINT | `SharepointConnectorDriver` | `accessToken`, `siteId`, `driveId` | Stub |

| Concern | Status | Notes |
|---------|--------|-------|
| OAuth authorization flows (Google / Microsoft) | BLOCKED | Live drivers expect tokens in `config`; **no OAuth E2E verified** |
| `config.mode=demo` or `useStub=true` | DONE | Forces stub via `useConnectorDemo` |
| Encrypted refresh tokens | TODO | Documented in ARCHITECTURE; not implemented in schema |

## Frontend ↔ API

| Area | Status | Notes |
|------|--------|-------|
| Vite dev proxy → port 7000 | DONE | Per `backend-v2/README.md` — UNVERIFIED |
| SSE chat client | DONE | `lib/chat-stream.ts` — UNVERIFIED |
| TypeScript types | DONE | `frontend/src/types.ts` — partial coverage assumed |

## Evaluation

| Item | Status | Notes |
|------|--------|-------|
| `POST/GET /api/v1/evaluation/runs` | DONE | Super-admin only |
| Frontend evaluation UI | DONE | `/admin/evaluation` in `App.tsx`; runtime UNVERIFIED |
| Metric objectivity | BLOCKED | LLM-judge / heuristic — see BLOCKERS |

## memora-mvp

| Item | Status | Notes |
|------|--------|-------|
| Application source | BLOCKED | No `package.json`. `src/`, `tests/`, and `public/` exist and contain no files |
| SQLite artifacts | DONE | `data/memora.sqlite*` present (legacy data only) |