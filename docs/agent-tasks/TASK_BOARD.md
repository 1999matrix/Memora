# Task board

Single owner per row. **Present-in-code** = implementation exists in repository; **Runtime** = UNVERIFIED unless stated otherwise.

| ID | Task | Owner | Status | Notes |
|----|------|-------|--------|-------|
| T-01 | Auth (register, login, refresh, logout, me) | composer-backend | DONE | Present-in-code; runtime UNVERIFIED |
| T-02 | Users (`/users/me`, profile patch) | composer-backend | DONE | Present-in-code; runtime UNVERIFIED |
| T-03 | Organizations CRUD + members | composer-backend | DONE | Present-in-code; runtime UNVERIFIED |
| T-04 | Workspaces CRUD + members | composer-backend | DONE | Present-in-code; runtime UNVERIFIED |
| T-05 | Document upload, list, get, delete, reprocess | composer-backend | DONE | Present-in-code; BullMQ worker UNVERIFIED |
| T-06 | Document `metadata.pipelineStage` | composer-backend | DONE | Written in `document-processing.service.ts`; runtime UNVERIFIED |
| T-07 | Connectors CRUD, test, sync, types | composer-backend | DONE | Present-in-code; live OAuth UNVERIFIED |
| T-08 | Retrieval search API | composer-backend | DONE | Present-in-code; runtime UNVERIFIED |
| T-09 | Chat SSE + conversations + memory | composer-backend | DONE | `npm run test` in `backend-v2/api`: citation-guard 2 passed, 0 failed. SSE runtime still UNVERIFIED |
| T-10 | Feedback + knowledge summaries | composer-backend | DONE | Present-in-code; runtime UNVERIFIED |
| T-11 | Admin dashboard + cost analytics | composer-backend | DONE | Present-in-code; super-admin gate in code |
| T-12 | Evaluation service (`/evaluation/runs`) | composer-backend | DONE | Present-in-code; metrics not objective benchmarks |
| T-13 | Frontend auth, orgs, workspace shell | composer-frontend | DONE | TypeScript + Vite; runtime UNVERIFIED |
| T-14 | Frontend chat, documents, connectors, search, summaries | composer-frontend | DONE | Maps to API; runtime UNVERIFIED |
| T-15 | Frontend admin page | composer-frontend | DONE | Links to `/admin/evaluation` |
| T-16 | Evaluation UI (admin/workspace) | composer-frontend | DONE | `Evaluation.tsx` at `/admin/evaluation`; runtime UNVERIFIED |
| T-17 | Agent task & design docs | composer-docs | DONE | Status lines updated after pipeline stage and evaluation UI landed |
| T-18 | Agent review reports | grok-review | DONE | `docs/agent-reviews/`. After review: org removal drops workspace membership and workspace access rechecks org membership; chunk page numbers are no longer `index // 3`. Other P1s remain |
| T-19 | Design research & visual QA docs | grok-review / parent | — | Parent owns `DESIGN_RESEARCH.md`, `VISUAL_QA.md` |
| T-20 | pgvector migrations / RLS | composer-backend | TODO | No RLS in schema |
| T-21 | Restore or deprecate `memora-mvp` | composer-docs | BLOCKED | Source absent — see BLOCKERS |

## Legend

- **DONE** — Code or doc artifact exists; may still be UNVERIFIED at runtime.
- **IN_PROGRESS** — Active cross-agent work.
- **TODO** — Not started or not wired in UI.
- **BLOCKED** — External dependency or missing artifact.