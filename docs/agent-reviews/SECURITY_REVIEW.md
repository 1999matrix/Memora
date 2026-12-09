# Security review

Reviewer: Grok 4.7. Trace is `backend-v2` unless noted. Nest copies the membership and SQL pattern and the org-removal gap. No exploit was executed. No servers were started.

## Auth middleware

`requireAuth` (`backend-v2/api/src/http/middleware/auth.ts:13-35`) requires `Authorization: Bearer`, verifies with `jwt.accessSecret`, reloads the user, and rejects inactive accounts. Missing or bad tokens become 401. That part holds.

`requireSuperAdmin` (`:38-48`) checks `user.role === 'SUPER_ADMIN'` but reports failure as `UnauthorizedException` (“Forbidden”). It is a role check with the wrong status. Admin and evaluation routes use it (`routes.ts:572-614`).

Refresh tokens use a different secret and a stored hash (`auth.service.ts:42-67`, `:96-98`). Logout clears the hash. Access tokens are not the refresh token. One refresh hash means one session; a second login invalidates the previous refresh. There is no token-type claim, so safety depends on the two secrets staying different. Boot validation requires both secrets and a minimum length of 16 (`bootstrap/env.ts:5-12`, `env.validation.ts:17-18`).

Gaps:

- `GET /api/v1/users/:id` (`routes.ts:113-118`) is any authenticated caller plus `findSafeById`. `toSafeUser` returns email, name, role, `lastLoginAt` (`user.util.ts:16-28`). That is an IDOR for every account, not only teammates.
- Chat’s SSE catch (`routes.ts:456-468`) turns exceptions, including authz failures inside the generator, into HTTP 200 events. The UI shows `event.message`. It does not grant the chunks, but it confirms the failure mode in the body of a 200.
- Swagger is mounted with no auth (`app.ts:36`, `swagger.ts:6`).
- Register and login are public. Fine for a demo, open signup for an “enterprise” tenant product.

Tokens live in `localStorage` (`frontend/src/lib/client.ts:14-32`). Any XSS on the frontend origin reads them. CORS is `origin: true` with `credentials: true` (`app.ts:25`). Cookies are not the session, so this is not currently a cross-site cookie read. It becomes one if cookies are added later.

## Membership vs documents and retrieval

Workspace routes call `assertWorkspaceMember` (`membership.service.ts:42-47`), which loads `WorkspaceMember` and 404s if missing. It does **not** load `OrganizationMember`.

Document list, upload, get, delete, and reprocess:

- List and upload check the workspace (`documents.service.ts:28-30`, `:80-83`).
- Get-by-id loads the row, then checks that workspace (`:108-122`).
- Delete and reprocess call `findOne` (`:125-134`). Any member, including a viewer, can delete or reprocess. Connector create/update/sync require `WorkspaceRole.ADMIN` (`connectors.service.ts:48-52`). Documents do not.

Adding a workspace member does require an org membership at insert time (`workspaces.service.ts:138-142`).

Removing an org member deletes only `OrganizationMember` (`organizations.service.ts:246`). Workspace rows for that user are left in place. After revocation, `assertWorkspaceMember` still passes, and retrieval and document reads still succeed. That is continued access to tenant documents by someone the org admin removed.

## Cross-tenant: retrieval SQL

All three queries filter `workspaceId` and nothing about the organization.

- Chunks vector: `retrieval.service.ts:48-49` `WHERE c."workspaceId" = $2 AND d.status = 'READY'`.
- Chunks lexical: `:74-75` same workspace predicate.
- Summaries: `:96` `WHERE s."workspaceId" = $2` only.

`organizationId` is read after the search, only to fill `RetrievalQueryLog` (`:125-133`). Document list is the same shape: membership, then `where: { workspaceId }` (`documents.service.ts:83`).

Bound parameters stop the caller from splicing SQL. A random workspace UUID fails the membership check. There is no second predicate that would save you if `WorkspaceMember` is stale or wrong. Because org removal does not delete those rows, the SQL filter does not enforce organization boundaries. It enforces workspace membership, and that membership outlives the org grant.

Same SQL shape in `backend/src/modules/retrieval/retrieval.service.ts` (organization id only on the log write, around lines 132-138). Same org-member delete without workspace cleanup (`backend/src/modules/organizations/organizations.service.ts:256`).

## Chat workspace mixup

`streamChat` checks membership of the URL workspace (`chat.service.ts:101-104`). If `conversationId` is set, it checks membership of `conversation.workspaceId` and that `conversation.userId` matches (`:116-123`). It never requires `conversation.workspaceId === workspaceId`.

Retrieval then uses the URL workspace (`:145-149`). The new message is written on the conversation, whose `organizationId` may be the other workspace’s org. A user who still belongs to two workspaces can store workspace B excerpts on a workspace A conversation. Other users cannot read that conversation (`getConversation` requires the same `userId`, `:65-67`). It is cross-workspace integrity, not a cross-user read. It is still broken authz of the conversation boundary.

## Connector secrets

`sealConnectorConfig` (`connector-credentials.util.ts:11-16`, `:67-84`) AES-256-GCM-encrypts `token`, `apiToken`, `accessToken`, `refreshToken`, `connectionString` when the JWT access secret is at least 16 characters. The key is `SHA-256(jwt.accessSecret)` (`:28-32`). Rotating the access secret makes stored blobs undecryptable, and anyone who has the access secret can decrypt connector credentials. `openConnectorConfig` (`:87-109`) still accepts legacy plaintext.

`password`, `apiKey`, `secret`, `clientSecret`, and `privateKey` are not in the set. They are stored and returned as plaintext.

`findAll` / `findOne` return the Prisma row, config included, to any workspace member (`connectors.service.ts:90-117`). Encrypted fields leave as `enc:v1:` ciphertext. Unlisted secret fields leave as plaintext. `testConnection` (`:161-173`) decrypts and calls the driver for any member, not only admins.

`PostgresqlConnectorDriver.sync` (`live-connector.drivers.ts:140-144`) runs `pool.query(sql)` on a connection string from config. The SQL is chosen by a workspace admin and executed on the API host. There is no read-only flag, statement allowlist, or egress allowlist. That is an intentional connector with the blast radius of “the Node process will connect wherever this admin points.”

## Prompt injection

Document text is data in the user message, not a separate channel (`openai-ai.client.ts:385-396`). The v2 system prompt says not to follow instructions inside it (`ai-client.interface.ts:36`). The model can ignore that. Retrieved text can contain `User question:` and override the real question by position. Summaries fold message content back into later prompts (`summarizeConversation` at `openai-ai.client.ts:310-333`). On the Python path the summary is a system message (`llm.py:26-28`) and the untrusted-data sentence is absent.

Rerank also sends raw passage text to the model (`openai-ai.client.ts:185-206`). A chunk can try to bias scores. That changes ranking, not authz.

This is not a sandbox. It is a prompt.

## Rate limits

Global limiter: 100 requests / 60s (`app.ts:27-33`). Auth routes add 20 / 60s (`routes.ts:29-33`). Implementation (`redis-rate-limit.ts:12-48`):

- Key is the first `X-Forwarded-For` hop, with no trusted-proxy check (`:27-31`). Clients can rotate the header and dodge the limit.
- Redis errors call `next()` (`:44-47`). Limiter failure means no limit.
- Chat, retrieval, upload, and connector sync share the global IP bucket. There is no per-user or per-token budget. `multer` uses memory storage with no file-size limit (`routes.ts:13`); the 20MB check happens after the buffer exists (`documents.service.ts:37-38`).

## AI sidecar

`ai-service/app/main.py:9-11` mounts `rag.py` with no authentication. `/v1/chat/stream` and `/v1/embed` use the process OpenAI key when configured (`llm.py:12-42`, `embeddings.py:19-31`). The sidecar cannot read another tenant’s rows because it has no tenant data. It can spend the key and echo any context the caller posts, if the port is reachable. `container.ts` will prefer this service over the in-process client whenever the URL is set.

## Severity

- **P0** — Revoked organization members keep workspace membership, and retrieval SQL does not also require `organizationId`. They can still read documents and chat. `organizations.service.ts:246`, `membership.service.ts:42-47`, `retrieval.service.ts:48-49`.
- **P1** — `GET /users/:id` discloses any user’s email and profile to any logged-in caller.
- **P1** — Chat does not bind `conversation.workspaceId` to the workspace in the URL, then retrieves the URL workspace into that conversation.
- **P1** — Connector config is returned to every member; the seal list is a short key allowlist; the encryption key is the JWT access secret. Postgres sync is arbitrary SQL from the server.
- **P1** — Unauthenticated AI sidecar, and its prompt puts conversation summary in the system role. Document text is not isolated from instructions on either path. The Node sentence is only a mitigation.
- **P1** — Any workspace member can delete and reprocess documents.
- **P2** — Rate limit trusts `X-Forwarded-For` and fails open. Chat authz errors are HTTP 200. Upload is buffered before the size check. CORS reflects any origin with credentials enabled.
- **P3** — Super-admin denial is 401. Swagger is public. Single refresh-token slot.

## Not checked

No penetration run, no JWT secret comparison in a live `.env`, no confirmation that production sets `AI_SERVICE_URL` or binds the sidecar publicly. Nest routes were not re-read line by line; the org-delete and retrieval SQL findings were confirmed in both trees.
