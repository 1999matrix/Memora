# UI review

Reviewer: Grok 4.7. Files are TypeScript, not JavaScript: `frontend/src/pages/Chat.tsx`, `frontend/src/pages/Documents.tsx`, `frontend/src/index.css`. Visual QA was not executed. No screenshot, no browser, no mobile viewport, no interaction pass.

## Chat.tsx

`ChatPage` is a three-column workspace chat: conversation list, transcript, evidence.

- Data: React Query for conversations and the thread (`Chat.tsx:42-52`). Send uses `streamChat` and reads `meta.citations` before tokens (`:88-92`). Those citations are the retrieval list from the API, not a parse of the assistant prose. The panel is honest about that only in the subtitle on wide screens (`:149-151`). The empty evidence state says “Sources appear here after the model cites documents” (`:263-265`), which is the wrong causal story. Citations arrive in `meta` before the model finishes.
- Evidence is `hidden … xl:flex` (`:254`). The conversation list is `hidden … lg:flex` (`:117`). Below those breakpoints the user cannot switch threads or read excerpts in this layout. There is no alternative disclosure.
- Answers render with `whitespace-pre-wrap` (`:371`). No markdown, no link between `[1]` in the model text and the chips. Chips and the `Sources:` block the prompt demands can both show.
- Page labels use `c.pageNumber` as “Page N” (`:283-285`, `:390`). The API’s page number is a chunk index formula (RAG review). The UI presents it as a page.
- Delete conversation has no confirm (`:154-165`). Thumbs call `feedbackApi` (`:349-356`). Errors surface in `Alert`.
- Focus: the composer has a real label (`:203-205`). Send and new-chat buttons have `aria-label`s. Evidence `<aside>` has `aria-label`. That is better than a generic chatbot shell.

Generic-AI patterns that are present: rounded chat bubbles, user bubble inverted, thumbs up/down, “Ask the workspace,” skeleton rows, Phosphor icons, `rounded-2xl`. The teal evidence column and the mono citation index are the parts that are not the default purple-gradient template. Plus Jakarta Sans is still a very common “AI product” face (`index.css:7`).

`sourceUrl` is an `<a target="_blank" rel="noreferrer">` (`:316-325`). Retrieval currently sets `sourceUrl: null` (`retrieval.service.ts:119`), so this control is unused until a connector fills it. When it does, the href is whatever was stored.

## Documents.tsx

TypeScript page, workspace from the route.

- Upload via a hidden file input, accept list matches the stated types (`Documents.tsx:61-72`). No drag-and-drop, no client-side 20MB check (the API checks after buffering).
- List is name, size, time, status badge, optional pipeline stage and `errorMessage` (`:92-105`). No viewer, no chunk preview, no citation deep link. “View documents” in chat only navigates to this list (`Chat.tsx:309-314`).
- Pending/processing rows poll every 3s (`:38-46`). Ready rows do not.
- Delete and “Refresh summary” have no confirm (`:123-141`). Retry is only on `FAILED` (`:109-121`).
- Empty, loading, and error states exist (`:82-90`).

This is a plain operational list. It does not look like a marketing hero. It also does not show whether a READY file was extracted or stub-invented.

## index.css

Tailwind v4 `@theme` tokens (`index.css:1-18`): Plus Jakarta Sans, IBM Plex Mono, ink `#12161c`, paper `#f2f4f6`, accent `#0e6b5c`. No gradient, no glass, no heavy shadow in this file.

`body` sets the paper background (`:27-33`). `.dark body` overrides background and foreground (`:35-38`) but does not redefine `--color-ink` / `--color-paper`. Dark mode depends on `dark:` utilities in components. `:focus-visible` and `prefers-reduced-motion` are set (`:44-56`). Selection uses the accent.

Chat’s dark panels use raw hex `#12161c` (`Chat.tsx:117`, `:254`) rather than the token. Fine visually if it matches; it will drift from the token later.

## Severity

- **P1** — The evidence UI labels retrieval metadata as model citations and labels synthetic page numbers as pages. On a narrow viewport the evidence column is not in the layout at all, so the only “sources” left are whatever the model wrote in the answer text.
- **P2** — Conversation list is desktop-only. Document delete and summary refresh have no confirm. Chat cannot open the cited chunk, only the document list. Answer text is not linked to chips.
- **P3** — Dark panel hex duplicates the ink token. Empty evidence copy blames the model.

## Not checked

Visual QA was not executed by this reviewer. No screenshot, no keyboard walk-through, no contrast measurement, no check that `.dark` is actually toggled on these routes, no look at Landing or other pages except where a search hit them (`Landing.tsx` and `integrations-grid.tsx` do use gradients; Chat and Documents do not).
