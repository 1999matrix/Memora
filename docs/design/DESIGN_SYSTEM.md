# Memora design system

**Source of truth for tokens:** `frontend/src/index.css` (Tailwind v4 `@theme`).  
**Stack:** React, TypeScript, Vite, Tailwind CSS v4, `@phosphor-icons/react`, `@fontsource` fonts.

## Typography

| Token | Value |
|-------|--------|
| `--font-sans` | Plus Jakarta Sans Variable, Plus Jakarta Sans, system-ui |
| `--font-mono` | IBM Plex Mono |

Body uses `font-family: var(--font-sans)`. Admin metrics and code-like values use `font-mono` in pages.

## Color palette

| Token | Hex / role |
|-------|------------|
| `--color-ink` | `#12161c` — primary text (light) |
| `--color-ink-2` | `#2a313c` |
| `--color-paper` | `#f2f4f6` — page background (light) |
| `--color-paper-2` | `#e7eaee` |
| `--color-surface` | `#fbfcfd` — cards, panels |
| `--color-accent` | `#0e6b5c` — primary brand / CTA |
| `--color-accent-hover` | `#0b574b` |
| `--color-accent-soft` | `#dceee9` — selected nav, badges |
| `--color-danger` | `#9b2c2c` |

### Dark mode

- Page: `#0e1116` background, `#e8eaed` text (`index.css` + shell).
- Components use `dark:` variants with white/ink opacity scales — no separate dark token file.

## Motion

| Token | Value |
|-------|--------|
| `--ease-out-soft` | `cubic-bezier(0.32, 0.72, 0, 1)` |

Used on buttons, inputs, nav. `prefers-reduced-motion: reduce` collapses animations to ~0.

## Focus & selection

- Focus visible: `2px solid var(--color-accent)`.
- Text selection: `color-mix` with accent at 28%.

## Component primitives (`frontend/src/components/ui.tsx`)

- **Button** — `primary` (accent fill), `secondary`, `ghost`, `danger`; rounded-full; `active:scale-[0.98]`.
- **Field**, **Input**, **Textarea**, **Select** — rounded `[10px]`, ring borders, accent focus ring.
- **Surface** — nested rounded container with subtle inset highlight (not glass blur).
- **Badge** — `neutral` | `good` | `warn` | `bad` | `accent`.
- **PageHeader**, **EmptyState**, **Skeleton**, **Alert**.

## Layout shell (`frontend/src/components/shell.tsx`)

- Workspace: left sidebar (md+), `100dvh` full-height, paper/surface backgrounds.
- Nav: Chat, Documents, Integrations, Summaries, Search, Settings.
- Super-admin link to `/admin` when `user.role === 'SUPER_ADMIN'`.

## Banned anti-patterns (product UI)

Do **not** introduce:

- Purple/violet **AI gradients** or “magic” hero backgrounds.
- Sparkle icons / “AI shimmer” decoration as default chrome.
- **Glassmorphism** (heavy backdrop-blur cards) as primary surfaces.
- **Fake metrics** or fabricated social proof on marketing surfaces.

Prefer: paper/surface neutrals, accent teal, editorial spacing, real data from API only.

## Skills reference

For new UI work, prefer `.agents/skills/frontend-design` (also locked in repo `skills-lock.json`). See `docs/UI_TOOLING.md`.