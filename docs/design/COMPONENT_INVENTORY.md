# Component inventory (frontend)

**Root:** `frontend/src` — TypeScript React. Last scanned: 2025-12-09.

## Shared components (`src/components/`)

| File | Exports | Role |
|------|---------|------|
| `ui.tsx` | `Button`, `Field`, `Input`, `Textarea`, `Select`, `Surface`, `Badge`, `EmptyState`, `Skeleton`, `PageHeader`, `Alert` | Design-system primitives |
| `shell.tsx` | `WorkspaceShell`, `AuthGate`, `GuestGate`, `TopBar`, … | Routing gates, workspace chrome, nav |
| `integrations-grid.tsx` | Grid of connector types | Marketing / connectors UX helper |

## Pages (`src/pages/`)

| File | Route(s) in `App.tsx` |
|------|------------------------|
| `Landing.tsx` | `/` |
| `Auth.tsx` | `LoginPage` → `/login`, `RegisterPage` → `/register` |
| `Orgs.tsx` | `/orgs`, `/orgs/:orgId`, `/orgs/:orgId/settings` |
| `Profile.tsx` | `/profile` |
| `Admin.tsx` | `/admin` |
| `Evaluation.tsx` | `/admin/evaluation` |
| `Chat.tsx` | `/w/:workspaceId/chat`, `.../chat/:conversationId` |
| `Documents.tsx` | `/w/:workspaceId/documents` |
| `Connectors.tsx` | `/w/:workspaceId/connectors` |
| `Summaries.tsx` | `/w/:workspaceId/summaries` |
| `Search.tsx` | `/w/:workspaceId/search` |
| `WorkspaceSettings.tsx` | `/w/:workspaceId/settings` |

## Libraries (`src/lib/`)

| Module | Purpose |
|--------|---------|
| `auth.tsx` | Session, providers, gates |
| `theme.tsx` | Light/dark toggle |
| `api.ts` / `client.ts` | HTTP client, typed API wrappers |
| `chat-stream.ts` | SSE consumption for chat |
| `format.ts` | `cn`, names, currency |
| `integrations.ts` | Connector metadata for UI |

## Types

| File | Purpose |
|------|---------|
| `types.ts` | Shared TS interfaces aligned with API |

## Not present (TODO)

| Item | Status |
|------|--------|
| Dedicated **Evaluation** page | Present — `pages/Evaluation.tsx`, route `/admin/evaluation` |
| Storybook / component catalog | TODO |
| Shared data-table / modal primitives beyond `ui.tsx` | TODO — pages may inline patterns |

## Icons

`@phosphor-icons/react` — used in shell nav and elsewhere.

## Styling approach

- Tailwind utility classes + `@theme` tokens from `index.css`.
- No separate CSS modules per page observed in file list.