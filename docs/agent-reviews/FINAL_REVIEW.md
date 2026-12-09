# Final review

Reviewer: Grok 4.7. Independent read of the repo. No source files were changed. **Not approved for production.** Servers, workers, the Python sidecar, migrations, and the browser were not run. Findings are from code, not from a live tenant.

## P0–P3

| Sev | Id | Area | Finding |
|---|---|---|---|
| P0 | F1 | Authz | Removing an organization member deletes only `OrganizationMember` (`backend-v2/api/src/domain/modules/organizations/organizations.service.ts:246`). Retrieval and documents authorize `WorkspaceMember` only (`membership.service.ts:42-47`). SQL filters `workspaceId`, not organization (`retrieval.service.ts:48-49`, `:74-75`, `:96`). A revoked user keeps document and chat access. Same pattern in Nest. |
| P0 | F2 | RAG | Citations shipped to the UI include invented page numbers: `floor(chunkIndex / 3) + 1` in Node and Python chunkers, rendered as “Page N” (`openai-ai.client.ts:141`, `chunking.py:12`, `Chat.tsx:283-285`). With no OpenAI key, `auto` uses the stub, which indexes canned policy sentences as the uploaded PDF/DOCX (`stub-ai.client.ts:40-47`) and chat cites that text under the real filename. |
| P1 | F3 | RAG | Citation **ids** come from retrieval contexts, not from model text (`citation-guard.ts:13-31`). That blocks invented document ids. It does not mean the answer used those chunks. Chips are attached before generation (`chat.service.ts:152-162`). Nest still calls the model when retrieval is empty. |
| P1 | F4 | RAG | `precisionAtK`, `recallAtK`, `mrr`, and `faithfulness` are substring / blob heuristics (`evaluation.service.ts:67-85`, `retrieval-eval.util.ts:10-18`). They are not Precision@K, Recall@K, MRR over a qrel set, or faithfulness of an answer. NDCG is not implemented. The judge never sees an answer. |
| P1 | F5 | Architecture | Nest `backend/` and Express `backend-v2/` duplicate the domain. Chat safety has already drifted. `AI_SERVICE_URL` swaps in Python `llm.py`, whose system prompt is one line and whose summary is a system message (`container.ts:106-116`, `llm.py:20-36`). |
| P1 | F6 | Authz | `GET /users/:id` returns any user’s email and profile to any authenticated caller (`routes.ts:113-118`, `user.util.ts:16-28`). |
| P1 | F7 | Authz | `streamChat` does not require `conversation.workspaceId` to equal the URL workspace, then retrieves the URL workspace into that conversation (`chat.service.ts:116-149`). |
| P1 | F8 | Secrets | Connector `config` is returned to every workspace member. Only five key names are encrypted, with a key derived from `JWT_ACCESS_SECRET` (`connector-credentials.util.ts:11-32`, `connectors.service.ts:90-117`). Other secret-like fields stay plaintext. |
| P1 | F9 | SSRF / SQL | Workspace-admin Postgres connector runs caller-supplied SQL on the API host (`live-connector.drivers.ts:140-144`). No allowlist. |
| P1 | F10 | AI boundary | `ai-service` has no auth (`main.py:9-11`). Document text is placed where the model treats it as instructions. Node adds one untrusted-data sentence; Python does not. |
| P1 | F11 | Authz | Any workspace member can delete or reprocess a document (`documents.service.ts:125-144`). Connector mutations require admin. |
| P1 | F12 | UI | Evidence column is `xl` and up only. Its empty copy says the model cited the sources. Page labels repeat F2. Narrow screens are left with model prose as the only source list. |
| P2 | F13 | Limits | Rate limit keys off client-supplied `X-Forwarded-For` and fails open if Redis errors (`redis-rate-limit.ts:27-47`). No per-user chat budget. Upload is fully buffered before the 20MB check. |
| P2 | F14 | HTTP | Chat authz failures can be SSE `type:error` on HTTP 200 (`routes.ts:465-467`). CORS is `origin: true` with credentials. Session is Bearer in `localStorage`, so this is a footgun, not a current cookie theft. |
| P2 | F15 | RAG | Lexical search is English-only. `topK` is uncapped. Summary rows can be cited with the summary id as `documentId`. |
| P2 | F16 | UI | No confirm on document or conversation delete. Chat cannot open the cited chunk. Document list has no preview. |
| P3 | F17 | API | Super-admin denial uses 401. Swagger is unauthenticated. One refresh-token hash per user. |

## Implemented

- Express API with JWT access checks, refresh-token hash, org and workspace CRUD, document upload queue, connector registry, hybrid pgvector + full-text retrieval, RRF, optional LLM rerank, streaming chat, conversation memory, feedback, admin cost summary, golden-set runner, helmet, a Redis rate limiter, and AES-GCM for a short list of connector fields.
- Citation objects are built from retrieved chunks on the v2 path, and v2 refuses to call the model when that list is empty.
- Frontend chat and documents are TypeScript, with a real evidence column on wide screens, focus outlines, and reduced-motion CSS.

## Missing

- Organization id in retrieval and document SQL, and workspace cleanup when an org member is removed.
- A single AI implementation. Nest, in-process OpenAI/stub, and the Python sidecar disagree.
- Real PDF page numbers. A refusal or entailment check tying answer sentences to excerpts.
- Eval that matches the metric names (no NDCG, no answer-conditioned faithfulness).
- Auth on the AI sidecar. Role checks on document delete. A complete secret field list and a key that is not the JWT secret.
- `memora-mvp` application: `package.json` and source are absent. The folder is not buildable. `README.md` there already says so.
- Mobile evidence and conversation navigation.

## Unverified

This review did not start Postgres, Redis, the API, the worker, the Python service, or the Vite app. It did not upload a file, call chat, or confirm a revoked user against a live database. It did not screenshot the UI. Visual QA was not executed. Nest was spot-checked, not re-reviewed route by route. Whether a deployed environment sets `AI_SERVICE_URL`, `AI_PROVIDER=stub`, or a public sidecar port was not observed.

## Production

Do not ship this as a multi-tenant knowledge system. F1 is a revoked-user data leak in the authorization path the SQL trusts. F2 ships invented pages, and on the default stub path invented document text, as citations. F4 will report a healthy retrieval score for a heuristic. Fix those before any production claim. A green eval run would not change this.
