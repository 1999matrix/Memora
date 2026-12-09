# Memora setup and use

This is the setup guide for the app that is maintained in this repository: the API in `backend-v2` and the web app in `frontend`.

`backend/` is an older NestJS copy. `memora-mvp/` has no `package.json` and no source files. Do not start those.

Local URLs after the steps below:

| What | URL |
|------|-----|
| Web app | http://localhost:5173 |
| API | http://localhost:7000 |
| API docs | http://localhost:7000/docs |
| Health | http://localhost:7000/health |

You need Node.js 20 or newer, npm, and Docker. An OpenAI API key is optional. Without it, only `.txt` and `.md` uploads are indexed, and chat answers come from the built-in stub.

## 1. Start Postgres and Redis

From `backend-v2`:

```powershell
cd backend-v2
copy .env.example .env
```

The database migrations enable the `vector` extension. The `postgres:17` image in `docker-compose.yml` does not include pgvector, so change the Postgres service image to `pgvector/pgvector:pg17` before the first start. Leave the user, password, database name, and port as they are (`postgres` / `postgres` / `memora` / `5432`).

```powershell
docker compose up -d postgres redis
```

`DATABASE_URL` in `.env.example` already matches that database. `JWT_ACCESS_SECRET` and `JWT_REFRESH_SECRET` must each be at least 16 characters. Replace the example values before anyone else can reach the API. Connector tokens are encrypted with `JWT_ACCESS_SECRET`. Changing that secret later makes stored connector credentials unreadable.

## 2. Install the API and apply migrations

```powershell
cd backend-v2
npm install
cd api
npm install
npx prisma generate
npx prisma migrate deploy
```

`prisma migrate deploy` creates the tables and the pgvector columns. If it fails with `extension "vector" is not available`, the Postgres container is not the pgvector image from step 1.

## 3. Choose how answers are generated

In `backend-v2/.env`:

| `AI_PROVIDER` | `OPENAI_API_KEY` | Behavior |
|---------------|------------------|----------|
| `auto` (default) | empty | Stub. Text and Markdown only. PDF and DOCX fail ingestion. |
| `auto` | set | OpenAI for extraction, embeddings, and chat. |
| `stub` | ignored | Always the stub. |
| `openai` | required at startup | Always OpenAI. The API will not boot without a key. |

Leave `AI_SERVICE_URL` empty for local use. If it is set, the API sends extraction, embeddings, and chat to the Python service and ignores `AI_PROVIDER`.

Default models are `gpt-4o-mini` for chat and summaries, and `text-embedding-3-small` for embeddings (1536 dimensions). Keep `EMBEDDING_DIMENSIONS=1536` unless you also change the database column and reindex every document.

## 4. Start the API and the worker

The worker is required. Uploads stay at `PENDING` if only the API is running.

From `backend-v2`, one terminal:

```powershell
npm run dev
```

That starts the API and the worker together. Or use two terminals inside `backend-v2/api`:

```powershell
npm run dev
npm run dev:worker
```

Check http://localhost:7000/health. Swagger is at http://localhost:7000/docs.

## 5. Start the web app

```powershell
cd frontend
copy .env.example .env
npm install
npm run dev
```

`frontend/.env` should contain:

```text
VITE_API_BASE_URL=http://localhost:7000
```

Open http://localhost:5173. The dev server also proxies `/api`, `/health`, and `/docs` to port 7000.

## 6. First login

1. Open http://localhost:5173 and choose **Register**. The new account is a normal user.
2. Create an organization. You become its owner.
3. Open the organization and create a workspace.
4. The workspace opens on **Chat**.

Roles:

| Role | What it allows |
|------|----------------|
| Organization owner or admin | Edit the organization, add and remove members. Removing a member also removes their workspace access in that organization. |
| Workspace admin | Manage connectors and workspace settings. |
| Workspace member | Chat, search, and upload documents. |
| Super admin | **Admin** and **Evaluation** in the app. Registration does not grant this. |

To make the first account a super admin, set the role in Postgres after you have registered, then sign out and sign in again:

```sql
UPDATE "User" SET role = 'SUPER_ADMIN' WHERE email = 'you@example.com';
```

## 7. Index knowledge

Open **Documents** in the workspace and upload a file. The limit is 20 MB. Allowed types are PDF, DOCX, TXT, and Markdown.

A document is not searchable until its status is **READY**. The page also shows a pipeline stage: `VALIDATING`, `PARSING`, `CHUNKING`, `EMBEDDING`, `INDEXING`, then `COMPLETED`. `FAILED` keeps the error text on the row. Use reprocess after you fix the cause.

With the stub provider, upload `.txt` or `.md` only. PDF and DOCX need `AI_PROVIDER=auto` (or `openai`) and `OPENAI_API_KEY`, or the Python service in the optional section below.

Page numbers are stored only when extraction actually knows the page. A missing page is left blank. It is not guessed from the chunk index.

## 8. Ask questions

Open **Chat**, type a question, and send it. The answer streams.

- On a wide screen, **Evidence** lists the passages that were retrieved. Select one to read the excerpt.
- On a narrow screen, select a citation under the answer. The excerpt appears under the composer.
- If the workspace has no matching passages, the reply says so and does not call the model. Citations stay empty.
- **Search** runs retrieval without writing a chat answer.
- Delete a conversation from its header. That removes the thread, not the documents.

Chat only uses documents in the current workspace that are `READY`, and only if you are still a member of both the workspace and its organization.

## 9. Connectors

**Connectors** is for workspace admins. The types are Google Drive, GitHub, Notion, Confluence, Jira, Slack, SharePoint, and PostgreSQL.

Paste non-secret settings and tokens into the config JSON. The API stores `token`, `apiToken`, `accessToken`, `refreshToken`, and `connectionString` encrypted. Responses omit those fields and set `credentialsConfigured` when a secret was saved. There is no hosted OAuth consent screen. A connector without real credentials does not sync live data.

After connecting, run sync. The worker downloads text and sends it through the same ingestion pipeline. A failed sync does not delete documents that were already indexed.

## 10. Admin and evaluation

Sign in as a super admin.

- **Admin** shows operational data returned by the API, including cost records when chat has been used.
- **Evaluation** (`/admin/evaluation`) runs the built-in question set against one workspace. Scores are heuristics and, when OpenAI is on, model judgments. They are not a published benchmark. The page shows the error from the API if the run fails.

## 11. Optional Python AI service

Use this only if you want extraction and chat in a separate process. From `backend-v2/ai-service`:

```powershell
python -m venv .venv
.\.venv\Scripts\Activate.ps1
pip install -r requirements.txt
uvicorn app.main:app --reload --port 8001
```

Then set this in `backend-v2/.env` and restart the API and the worker:

```text
AI_SERVICE_URL=http://localhost:8001
```

The Python process has no authentication. Keep it on localhost.

## 12. Checks

```powershell
cd backend-v2\api
npm test
npm run typecheck
```

```powershell
cd frontend
npm run build
```

`npm test` covers citation construction and connector secret redaction. It does not start Postgres.

## 13. Stop and reset

From `backend-v2`:

```powershell
docker compose stop postgres redis
```

Uploaded files for a local API live under `backend-v2/api/storage` (or `STORAGE_ROOT` if you changed it). `docker compose down -v` deletes the Postgres volume and all indexed data.

## What this setup does not include

- A verified Google or Microsoft OAuth login. Connector auth is the JSON config you paste.
- HTML or CSV upload. The API accepts PDF, DOCX, TXT, and Markdown.
- The `memora-mvp` folder as a runnable app.
- A guarantee that Docker Compose brings up the full API image. The path above runs Postgres and Redis in Docker and the API, worker, and web app on the host, which is the path these commands were written for.
