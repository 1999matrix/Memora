# Screen specifications

Mapped from `frontend/src/App.tsx`. Runtime/API behavior: **UNVERIFIED**.

## Public

| Route | Page | Purpose |
|-------|------|---------|
| `/` | `LandingPage` | Product landing; entry to login/register |
| `/login` | `LoginPage` | Email/password login (`GuestGate`) |
| `/register` | `RegisterPage` | Account creation (`GuestGate`) |

## Authenticated (global)

| Route | Page | Purpose |
|-------|------|---------|
| `/orgs` | `OrgsPage` | List/create organizations |
| `/orgs/:orgId` | `OrgWorkspacesPage` | Workspaces within org |
| `/orgs/:orgId/settings` | `OrgSettingsPage` | Org metadata & membership |
| `/profile` | `ProfilePage` | User profile & account |
| `/admin` | `AdminPage` | **SUPER_ADMIN** platform dashboard, costs, eval list (partial) |

Non–super-admins hitting `/admin` are redirected to `/orgs` (see `Admin.tsx`).

## Workspace shell (`/w/:workspaceId/*`)

Parent: `WorkspaceShell` + `AuthGate`. Index redirects to `chat`.

| Route | Page | Purpose |
|-------|------|---------|
| `/w/:workspaceId/chat` | `ChatPage` | SSE chat, conversations |
| `/w/:workspaceId/chat/:conversationId` | `ChatPage` | Deep-link conversation |
| `/w/:workspaceId/documents` | `DocumentsPage` | Upload, list, status (`DocumentStatus`) |
| `/w/:workspaceId/connectors` | `ConnectorsPage` | Connector CRUD, sync |
| `/w/:workspaceId/summaries` | `SummariesPage` | Knowledge summaries |
| `/w/:workspaceId/search` | `SearchPage` | Retrieval search UI |
| `/w/:workspaceId/settings` | `WorkspaceSettingsPage` | Workspace settings & members |

## Fallback

| Route | Behavior |
|-------|----------|
| `*` | Redirect to `/` |

## Planned / TODO screens

| Screen | Status | Notes |
|--------|--------|-------|
| **Evaluation runs UI** | **DONE in code** | `/admin/evaluation` (`Evaluation.tsx`). `POST/GET /api/v1/evaluation/runs`. Super-admin. Runtime UNVERIFIED. |
| Document pipeline stage indicator | **DONE in code** | `Documents.tsx` reads `metadata.pipelineStage`. Runtime UNVERIFIED. |

## UX constraints (see DESIGN_SYSTEM.md)

- Use ink/paper/accent palette; no purple AI gradients or glassmorphism on these screens.
- Show document status from API enum: PENDING | PROCESSING | READY | FAILED.