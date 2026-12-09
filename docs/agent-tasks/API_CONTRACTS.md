# HTTP API contracts (`backend-v2/api`)

**Source:** `api/src/http/routes.ts`  
**Base:** `/api/v1`  
**Default port:** `7000` (`PORT` in `.env.example`)

## Response envelope

| Pattern | Envelope |
|---------|----------|
| Most JSON routes | `{ "success": true, "data": … }` via `jsonEnvelope` middleware |
| **Exceptions (unwrapped)** | SSE chat, all health routes (`skipResponseWrap`) |

**Auth:** `Authorization: Bearer <accessToken>` on protected routes.  
**Public:** `POST /api/v1/auth/register`, `POST /api/v1/auth/login` (rate-limited).

## Health (no `/api/v1` prefix)

Mounted on the same Express router as v1, at application root:

| Method | Path | Auth | Body |
|--------|------|------|------|
| GET | `/health` | No | Full health check JSON |
| GET | `/health/live` | No | Liveness JSON |
| GET | `/health/ready` | No | Readiness JSON |

Runtime behavior: **UNVERIFIED**.

## Auth

| Method | Path | Auth |
|--------|------|------|
| POST | `/api/v1/auth/register` | Public |
| POST | `/api/v1/auth/login` | Public |
| POST | `/api/v1/auth/refresh` | Public (body: `refreshToken`) |
| POST | `/api/v1/auth/logout` | Bearer |
| GET | `/api/v1/auth/me` | Bearer |

## Users

| Method | Path |
|--------|------|
| GET | `/api/v1/users/me` |
| PATCH | `/api/v1/users/me` |
| GET | `/api/v1/users/:id` |

## Organizations

| Method | Path |
|--------|------|
| POST | `/api/v1/organizations` |
| GET | `/api/v1/organizations` | Query: `page`, `limit` |
| GET | `/api/v1/organizations/:id` |
| PATCH | `/api/v1/organizations/:id` |
| DELETE | `/api/v1/organizations/:id` |
| GET | `/api/v1/organizations/:id/members` |
| POST | `/api/v1/organizations/:id/members` |
| PATCH | `/api/v1/organizations/:id/members/:userId` |
| DELETE | `/api/v1/organizations/:id/members/:userId` |

## Workspaces

| Method | Path |
|--------|------|
| POST | `/api/v1/workspaces` |
| GET | `/api/v1/workspaces` |
| GET | `/api/v1/workspaces/:id` |
| PATCH | `/api/v1/workspaces/:id` |
| DELETE | `/api/v1/workspaces/:id` |
| GET | `/api/v1/workspaces/:id/members` |
| POST | `/api/v1/workspaces/:id/members` |
| PATCH | `/api/v1/workspaces/:id/members/:userId` |
| DELETE | `/api/v1/workspaces/:id/members/:userId` |

## Documents

| Method | Path | Notes |
|--------|------|-------|
| POST | `/api/v1/workspaces/:workspaceId/documents` | `multipart/form-data`, field `file` |
| GET | `/api/v1/workspaces/:workspaceId/documents` | Pagination |
| GET | `/api/v1/documents/:id` | |
| DELETE | `/api/v1/documents/:id` | |
| POST | `/api/v1/documents/:id/reprocess` | Re-queue processing |

## Connectors

| Method | Path |
|--------|------|
| GET | `/api/v1/connectors/types` |
| POST | `/api/v1/workspaces/:workspaceId/connectors` |
| GET | `/api/v1/workspaces/:workspaceId/connectors` |
| GET | `/api/v1/connectors/:id` |
| PATCH | `/api/v1/connectors/:id` |
| DELETE | `/api/v1/connectors/:id` |
| POST | `/api/v1/connectors/:id/test` |
| POST | `/api/v1/connectors/:id/sync` |

## Retrieval

| Method | Path | Body |
|--------|------|------|
| POST | `/api/v1/workspaces/:workspaceId/retrieval/search` | `{ query, topK? }` |

## Chat (SSE — unwrapped)

| Method | Path | Notes |
|--------|------|-------|
| POST | `/api/v1/workspaces/:workspaceId/chat` | `Content-Type: text/event-stream`; lines `data: {json}\n\n` |
| GET | `/api/v1/workspaces/:workspaceId/conversations` | |
| GET | `/api/v1/conversations/:id` | |
| GET | `/api/v1/conversations/:id/memory` | |
| DELETE | `/api/v1/conversations/:id` | |

## Feedback

| Method | Path |
|--------|------|
| POST | `/api/v1/messages/:messageId/feedback` |
| GET | `/api/v1/workspaces/:workspaceId/feedback` |

## Knowledge summaries

| Method | Path |
|--------|------|
| GET | `/api/v1/workspaces/:workspaceId/summaries` |
| POST | `/api/v1/workspaces/:workspaceId/summaries/refresh` |
| POST | `/api/v1/connectors/:id/summaries/refresh` |
| POST | `/api/v1/documents/:id/summaries/refresh` |

## Super-admin only

Middleware: `requireSuperAdmin` (in addition to Bearer).

| Method | Path | Notes |
|--------|------|-------|
| GET | `/api/v1/admin/dashboard` | |
| GET | `/api/v1/analytics/costs` | Query: `organizationId?` |
| POST | `/api/v1/evaluation/runs` | Body: `{ workspaceId, topK? }` |
| GET | `/api/v1/evaluation/runs` | |

## Swagger

Documented at `http://localhost:7000/docs` per `backend-v2/README.md` — **UNVERIFIED** this session.

## Related env keys (names only)

From `backend-v2/.env.example`: `DATABASE_URL`, `REDIS_URL` / `REDIS_HOST` / `REDIS_PORT`, `JWT_*`, `STORAGE_ROOT`, `EMBEDDING_DIMENSIONS`, `AI_PROVIDER`, `OPENAI_*`, `AI_SERVICE_URL`.