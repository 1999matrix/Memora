# Design research

Research date: 2026-12-09. Tool: TinyFish Search and Fetch (MCP namespace `user-tinyfish`, already connected). Patterns only. Memora does not copy branding or page structure.

## Decision

Memora keeps the existing interface: warm paper background, ink text, teal accent `#0e6b5c`, Plus Jakarta Sans, IBM Plex Mono. Navigation stays quiet. The chat workspace is a work surface: conversation list, answer, evidence. Citations are retrieved chunks, not decorative source chips.

## Sources

### Glean — AI Answers

- URL: https://docs.glean.com/user-guide/assistant/ai-answers
- Fetched: 2026-12-09
- Pattern: A direct answer sits with citations so the reader can check the source. Answers are limited to documents the user can already access. Full questions work better than keyword queries.
- Useful: Permission-aware answers and visible citations match Memora’s product rule.
- Adopted: Yes, as behavior. The chat evidence column lists document name, page, and excerpt from retrieved chunks.
- Adaptation: Memora does not put a generated answer above a search-result list. Search and chat stay separate routes. When retrieval returns nothing, the assistant says so and does not call the model for a factual answer.

### Glean — workplace search marketing

- URL: https://www.glean.com/enterprise-search
- Pattern: Marketing claims unified connectors, permission enforcement, and follow-up chat. No interaction detail beyond “results are permissions-aware.”
- Useful: Confirms the category expectation.
- Adopted: No visual treatment. Connector screens stay operational lists, not a connector-count hero.

### Linear — calmer interface (March 12, 2026)

- URL: https://linear.app/now/behind-the-latest-design-refresh
- Pattern: Navigation should recede once the user is in the task. Fewer icons, softer separators, warmer gray, compact chrome. Density without equal visual weight on every element.
- Useful: Stops the shell from competing with the answer and the evidence.
- Adopted: Yes. Existing shell borders stay low-contrast (`border-ink/8`). No extra iconography on operational screens.
- Adaptation: Memora does not add Linear’s tab bar or command palette in this pass.

### Intercom Inbox — three panels

- URL: https://www.intercom.com/help/en/articles/7911926-customize-the-inbox-to-suit-you-and-how-you-work-best
- Pattern: Left list, center work, right details. Panels collapse when horizontal space is tight. The right sidebar is contextual (details of the open item), not a second home page.
- Useful: Justifies a persistent evidence column on large screens and hiding it on small screens.
- Adopted: Yes for chat. Right column is citations for the active answer. It is hidden below the `lg` breakpoint rather than stacked as a pile of cards.
- Adaptation: No pin/unpin app marketplace, no emoji composer, no admin-enforced sidebar layout.

### Comparison roundups (not product UI)

- https://slite.com/learn/knowledge-base-softwares — Guru is described as governed, audit-ready knowledge; Slite as a lighter wiki. Useful only as category context.
- https://thedigitalprojectmanager.com/tools/best-enterprise-knowledge-management-software/ — Slite knowledge dashboard mentions verification status and filters. 
- Adopted: Document rows show real ingestion status and error text. No verification-score widgets and no invented activity feed.

## Not fetched as live product UI

Notion, Confluence, Guru, Dropbox Dash, and Slite app shells are behind login. Public marketing and comparison articles do not show their actual navigation. Those products were not copied. Browser screenshots of logged-in products were not taken.

## Rejected patterns

- Purple-pink “AI” gradients, sparkle icons, and glass panels.
- A single empty chat column with no knowledge context.
- KPI card grids filled with numbers that are not returned by the API.
- Citation chips that do not open the retrieved excerpt.
