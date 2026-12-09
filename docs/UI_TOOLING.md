# UI tooling & agent skills

For Memora frontend work in Cursor.

## Repo design skill

| Skill | Path | Lock file |
|-------|------|-----------|
| `frontend-design` | `.agents/skills/frontend-design/SKILL.md` | Listed in repo root `skills-lock.json` |

Use for intentional, non-generic UI when building or restyling surfaces.

## MCP — web context

| Namespace | Status | Notes |
|-----------|--------|-------|
| `user-tinyfish` | **Connected** (this Cursor session) | Search/fetch/automation per MCP catalog; **not authenticated by composer-docs** in this task |

Prefer TinyFish for external design references and docs when browsing is needed.

## Other MCP namespaces (session)

Available for UI inspiration / automation (use schemas via `GetDynamicTools`):

- `user-21st` — component catalog & UI references
- `user-motion` / `user-motion-plus` — Motion animation docs
- `cursor-ide-browser` / Playwright plugins — visual verification (manual/E2E)

**UNVERIFIED:** which of these were used for Memora screens.

## Skills pending install (parent agent)

Not present in `skills-lock.json` at inspection — **IN_PROGRESS** (parent installing; **do not run installers from docs agent**):

| Skill name | Status |
|------------|--------|
| `web-design-guidelines` | IN_PROGRESS |
| `react-best-practices` | IN_PROGRESS |
| `anti-ui-slop` | IN_PROGRESS |
| `ui-ux-pro-max` | IN_PROGRESS |

## Related locked skills (optional)

Also in `skills-lock.json` for taste/layout work: `design-taste-frontend`, `minimalist-ui`, `tailwind-design-system`, `redesign-existing-projects`, etc.

## Local dev UI stack

| Tool | Location |
|------|----------|
| Vite | `frontend/vite.config.*` |
| Tailwind v4 | `frontend/src/index.css` |
| React Query | Used in pages (e.g. `Admin.tsx`) |
| Phosphor icons | `@phosphor-icons/react` |

Runtime dev server: **UNVERIFIED** this session.