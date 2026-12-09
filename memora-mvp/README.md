# memora-mvp (legacy folder)

## Current state (verified 2026-12-09)

Directory listing shows:

- `package-lock.json`
- `data/memora.sqlite` (+ `-wal` / `-shm` sidecar files)
- `node_modules/`
- empty directories: `src/`, `tests/`, `public/`

**Not present:** `package.json` or any source files.

## Supported application

Use the maintained stack instead:

| Layer | Path |
|-------|------|
| API + workers | [`../backend-v2`](../backend-v2/README.md) |
| Web UI | [`../frontend`](../frontend) (React + **TypeScript** + Vite + Tailwind) |

Do **not** assume this folder runs a server. There is no MVP entrypoint in-repo until source is restored or the folder is removed.

## SQLite artifacts

The files under `data/` may be leftover local state from an earlier prototype. They are **not** wired to `backend-v2` (PostgreSQL + Prisma).

## If restoring MVP

1. Restore `package.json` and `src/` from version control or backup.
2. Document how it differs from `backend-v2` + `frontend`.
3. Update `docs/agent-tasks/BLOCKERS.md` (B-01) when resolved.

No new MVP server should be invented in documentation or code without an explicit product decision.