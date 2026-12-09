# RAG review

Reviewer: Grok 4.7. Primary path is `backend-v2`. Nest matches the metric math and the hybrid SQL; chat behavior has drifted (see architecture review). Servers were not run, so scores below are what the code computes, not a measured run.

## Hybrid retrieval

`RetrievalService.search` (`backend-v2/api/src/domain/modules/retrieval/retrieval.service.ts:24-142`):

1. Membership check, then embed the query.
2. Vector top-K on `DocumentChunk` (`:36-57`): cosine distance `<=>`, `workspaceId`, `status = READY`, non-null embedding.
3. Lexical top-K (`:59-83`): English `tsvector` / `plainto_tsquery` / `ts_rank`, same workspace and READY filters.
4. Summary vectors (`:85-104`): `KnowledgeSummary` by `workspaceId` only. No READY join. `documentId` falls back to the summary id (`COALESCE(s."documentId", s.id)`).
5. Reciprocal rank fusion, `k = 60` (`:145-166`), then `ai.rerank`.

RRF itself is a normal hybrid. Limits that matter:

- Lexical search is English-only. Other languages get vector-only hits.
- `topK` is taken from the request body with no cap (`routes.ts:430-436`).
- Summary rows are fused as if they were chunks. A summary with no document id is cited under a synthetic `documentId`.
- Node OpenAI rerank asks the model to score passages (`openai-ai.client.ts:176-224`) and falls back to lexical overlap. `HttpAiClient.rerank` is lexical only (`http-ai.client.ts:66-71`). Hybrid quality depends on which client the container built.
- SQL is `$queryRawUnsafe` but the text is static and values are bound (`$1`, `$2`, `$3`). This is not string-concatenated SQL injection. `organizationId` is not a predicate. See the security review.

## Citations are not parsed from model text

That part is sound.

`chat.service.ts:145-152` calls retrieval, then `citationsFromContexts` (`backend-v2/api/src/domain/ai/citation-guard.ts:13-31`). Ids, names, pages, and excerpts are copied from the retrieved chunks. The model cannot invent a `documentId` that gets stored. Empty retrieval skips the model and returns a fixed refusal (`chat.service.ts:20-21`, `:166-168`). A unit test checks that citation chunk ids are a subset of the input (`citation-guard.test.ts`).

What is not sound:

- Citations are the first five contexts **before** generation (`chat.service.ts:152-162`). They are not the spans the answer used. The model is also told to print a `Sources:` section (`ai-client.interface.ts:37-38`), so the UI can show two source lists that disagree: chips from retrieval, prose from the model.
- Nothing checks that the answer is entailed by those excerpts. A fluent hallucination is stored next to real chunk ids (`chat.service.ts:216-222`).
- Page numbers are invented at index time, then displayed as document pages. OpenAI and stub chunkers set `pageNumber: Math.floor(index / 3) + 1` (`openai-ai.client.ts:141`, `stub-ai.client.ts:64`). Python does `index // 3 + 1` (`chunking.py:12`). PDF text is extracted as one blob (`openai-ai.client.ts:104-110`); the parser’s pages are discarded. The UI prints `Page {n}` (`frontend/src/pages/Chat.tsx:283-285`, `:390`).
- Default stub extraction, used when `AI_PROVIDER=auto` and no API key, replaces PDF/DOCX bytes with canned sentences including “Memora PTO policy grants 24 annual leave days” (`stub-ai.client.ts:40-47`). Those sentences are chunked, embedded, and cited under the **uploaded file name**. The excerpt contains a `[STUB EXTRACTION]` banner, so it is not a silent fake document id, but it is invented corpus text shipped as that file.

Nest does not use `citationsFromContexts` and does not refuse on empty context (`backend/src/modules/chat/chat.service.ts:151-180`). Same “ids come from retrieval” idea, weaker empty case, no excerpt.

## Prompts

Shared v2 rules (`ai-client.interface.ts:32-38`): answer only from context, admit missing information, treat context as untrusted, do not invent titles or pages or URLs, end with `Sources:`.

`OpenAiAiClient.buildChatMessages` (`openai-ai.client.ts:367-401`) puts that string in the system role and pastes chunk bodies into the user message. History roles are only `user` or `assistant` (`conversation-memory.service.ts:47`). There is no delimiter the document cannot imitate (`User question:`, `---`, a fake system block). The untrusted-data line is a request to the model, not a control.

`StubAiClient.chatStream` (`stub-ai.client.ts:89-121`) mentions the prompt only by its length. The answer is a template that quotes the first chunk. It does not follow the system rules. It does not invent document ids; the caller still attaches retrieval citations.

Python (`llm.py:20-36`), used whenever `AI_SERVICE_URL` is set:

- System text is `Answer from context only. Cite sources.`
- `conversation_summary` is a **system** message. Summaries are produced from message text that can include retrieved document text, so document instructions can be promoted into the system role on a later turn.
- No “untrusted data” rule.

OpenAI judge prompt (`openai-ai.client.ts:241-243`) defines faithfulness as “context internally consistent and on-topic,” not “the answer is supported by the context.”

## Evaluation metrics are not the IR metrics they are named

`evaluation.service.ts:47-122` labels fields `recallAtK`, `precisionAtK`, `mrr`, `faithfulness`. There is no NDCG. There is no labeled relevant-set size `R`.

| Name in code | What it actually is | Standard metric it is not |
|---|---|---|
| `recall` `:68` | `1` if any hit’s text or title contains any expected hint substring, else `0` | Recall@K = \|relevant hits\| / \|relevant items\| |
| `precision` `:69` | (hits that contain any hint) / (hit count) | Precision@K over a qrel set. A hint match is not a relevance judgment, and extra true documents that lack the hint are false negatives |
| `mrr` `:71` | `1 / (rank+1)` of the first hint substring in the **post-rerank** list | MRR only if that substring test is the relevance definition. It is a heuristic, and rerank can move the rank after the SQL `LIMIT` |
| `citationAccuracy` `:73-77` | `1` if every hint string appears somewhere in the concatenated blob, else a ratio of hints | Not citation precision. It does not look at the stored citation objects or the answer |
| `faithfulness` `:79-85` | LLM-as-judge on the **retrieved blob**, or the heuristic below | Faithfulness needs an answer and a support check. No answer is generated in this loop |
| `answerRelevance` | Same judge, “could the context help?” | Not answer relevance of a generated answer |

Heuristic (`retrieval-eval.util.ts:10-18`): relevance is `1` if any hint is a substring, else `0.35` when the blob is longer than 20 characters. Faithfulness is `0.75` whenever that length check passes, else `0.15`. A long irrelevant blob scores 0.75 faithfulness.

`tokenCost` (`:86-87`) is `length/4 * 1.5e-7`. It is not provider usage.

Nest `evaluation.service.ts:67-85` uses the same formulas.

## Severity

- **P0** — Invented citation material is what the product shows. Page numbers are a chunk-index formula on the OpenAI path and the stub path, and the UI calls them pages. With no API key, PDF/DOCX indexing writes fabricated policy sentences and chat cites them as the user’s file (`stub-ai.client.ts:40-47`, `citation-guard.ts:22-30`, `Chat.tsx:283-285`).
- **P1** — Citations prove “these chunks were retrieved,” not “the answer used them.” The model can still contradict them. Empty-context refusal exists only on the Express path.
- **P1** — `precisionAtK` / `recallAtK` / `mrr` / `faithfulness` will not match Precision@K, Recall@K, MRR, or NDCG. NDCG is absent. Treating a green eval run as retrieval quality is a wrong answer about the system.
- **P2** — English-only lexical leg, uncapped `topK`, summary ids used as document ids, Python prompt weaker than the Node prompt.
- **P3** — Stub chat logs the system-prompt length and ignores the rules. Harmless if stub is never pointed at users; it is the `auto` default without a key.

## Not checked

No golden-set run, no embedding-dimension check against the pgvector column, no live comparison of Node vs Python chunk boundaries.
