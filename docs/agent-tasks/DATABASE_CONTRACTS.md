# Database contracts (Prisma → PostgreSQL)

**Source:** `backend-v2/api/prisma/schema.prisma`  
**Provider:** PostgreSQL (no Prisma `postgresqlExtensions` block in schema; pgvector applied via raw SQL for embeddings — **migration files not audited in this session**).

## Security note

**No Row Level Security (RLS)** policies are defined in Prisma. Tenant isolation is expected at the **application layer** (membership checks in services). Treat DB direct access as full trust boundary breach.

## Enums

| Enum | Values |
|------|--------|
| `OrganizationRole` | OWNER, ADMIN, MEMBER |
| `WorkspaceRole` | ADMIN, MEMBER |
| `UserRole` | SUPER_ADMIN, USER |
| `DocumentStatus` | PENDING, PROCESSING, READY, FAILED |
| `MessageRole` | USER, ASSISTANT, SYSTEM |
| `ConnectorType` | GOOGLE_DRIVE, GITHUB, NOTION, CONFLUENCE, JIRA, SLACK, SHAREPOINT, POSTGRESQL |
| `ConnectorStatus` | DISCONNECTED, CONNECTED, SYNCING, ERROR |
| `KnowledgeSummaryKind` | DOCUMENT, WORKSPACE, CONNECTOR |
| `FeedbackRating` | UP, DOWN |

## Core tenancy

| Model | Purpose |
|-------|---------|
| `User` | Credentials, `UserRole`, refresh token hash |
| `Organization` | Tenant org; slug unique |
| `OrganizationMember` | User ↔ org role |
| `Workspace` | Scoped under org |
| `WorkspaceMember` | User ↔ workspace role |

## Content & RAG

| Model | Purpose |
|-------|---------|
| `Document` | File metadata, `DocumentStatus`, optional `connectorId` / `externalId`, `metadata` JSON |
| `DocumentVersion` | Extracted text + content hash per version |
| `DocumentChunk` | Chunk text; **`embedding`** `Unsupported("vector(1536)")` — written via `$executeRawUnsafe` |
| `KnowledgeSummary` | Roll-up summaries; **`embedding`** `Unsupported("vector(1536)")?` |

### Document metadata extension (in flight)

| Field | Status |
|-------|--------|
| `metadata.pipelineStage` | **DONE in code** — `VALIDATING`, `PARSING`, `CHUNKING`, `EMBEDDING`, `INDEXING`, `COMPLETED`, `FAILED` in `document-processing.service.ts`. `DocumentStatus` enum unchanged. Runtime UNVERIFIED |

## Connectors

| Model | Purpose |
|-------|---------|
| `Connector` | Type, status, `config` JSON (non-secret fields; secrets intended for env/KMS later) |
| `ConnectorSyncItem` | Per-external-id sync state, link to `Document` |

## Conversations

| Model | Purpose |
|-------|---------|
| `Conversation` | Per user + workspace |
| `Message` | Roles, `citations` JSON |
| `ConversationSummary` | Rolling summary + message count |
| `MessageFeedback` | UP/DOWN + optional retrieved chunk snapshot |

## Operations & observability

| Model | Purpose |
|-------|---------|
| `LlmUsageEvent` | Token/cost telemetry |
| `AuditLog` | Action audit trail |
| `RetrievalQueryLog` | Search latency / result counts |
| `EvaluationRun` | Named run, `metrics` + `details` JSON (judge output) |

## Indexes (high level)

- Documents: `[workspaceId, status]`, `[organizationId]`
- Chunks: `documentId`, `workspaceId`, `organizationId`
- Connectors: `[workspaceId]`, `[organizationId, type]`
- Conversations: `[workspaceId, userId]`
- Various time-series indexes on usage, audit, retrieval logs

## pgvector

- Dimension **1536** (`EMBEDDING_DIMENSIONS` in `.env.example`).
- Prisma marks embeddings as **Unsupported**; application updates vectors with raw SQL.
- **UNVERIFIED:** extension enabled in DB migration for fresh installs.