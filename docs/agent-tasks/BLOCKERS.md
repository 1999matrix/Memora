# Blockers & risk register

| ID | Blocker | Impact | Owner | Status |
|----|---------|--------|-------|--------|
| B-01 | **`memora-mvp` source missing** — no `package.json`; `src/`, `tests/`, and `public/` are empty. Lockfile and `data/*.sqlite*` remain | Cannot run the MVP server | composer-docs | BLOCKED |
| B-02 | **Live OAuth not verified** — connectors use pasted tokens/API keys in JSON `config`; no confirmed Google/Microsoft OAuth UI flow | Connectors appear "connected" in stub mode; production auth unclear | composer-backend | BLOCKED |
| B-03 | **`OPENAI_API_KEY` presence unknown** — `.env` not inspected (values must not be copied into docs) | Chat/embed may fall back to stub or fail at runtime | composer-backend | UNVERIFIED |
| B-04 | **No PostgreSQL RLS** | DB-level tenant leak if credentials exposed | composer-backend | TODO |
| B-05 | **Evaluation metrics are not objective benchmarks** — `EvaluationRun.metrics` from LLM-judge / heuristics | Misleading "quality scores" if marketed as ground truth | composer-backend / composer-frontend | BLOCKED (communication) |
| B-06 | **pgvector extension on fresh DB** | Migrations not validated in this session; embed updates may fail | composer-backend | UNVERIFIED |
| B-07 | **Docker / CI runtime not executed here** | All "works locally" claims remain UNVERIFIED | — | UNVERIFIED |

## Non-blockers but track

- `metadata.pipelineStage` is written during processing. The documents page reads it. Runtime UNVERIFIED.
- Evaluation UI is routed at `/admin/evaluation`. Runtime UNVERIFIED.
- Connector secret encryption at rest — **TODO** per architecture checklist.