import type { ChatCitation, RetrievedChunk } from './ai-client.interface.js';

const EXCERPT_MAX = 400;

function trimExcerpt(content: string): string {
  const normalized = content.replace(/\s+/g, ' ').trim();
  if (normalized.length <= EXCERPT_MAX) {
    return normalized;
  }
  return normalized.slice(0, EXCERPT_MAX);
}

/** Maps retrieval hits to persisted citations; ids only come from input contexts. */
export function citationsFromContexts(
  contexts: RetrievedChunk[],
  maxCitations = 5,
): ChatCitation[] {
  if (!contexts.length) {
    return [];
  }

  return contexts.slice(0, maxCitations).map((c, index) => ({
    index: index + 1,
    documentId: c.documentId,
    documentName: c.documentName,
    chunkId: c.chunkId,
    pageNumber: c.pageNumber ?? null,
    sourceUrl: c.sourceUrl ?? null,
    excerpt: trimExcerpt(c.content),
  }));
}