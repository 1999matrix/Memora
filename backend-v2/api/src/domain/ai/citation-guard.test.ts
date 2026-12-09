import assert from 'node:assert/strict';
import { describe, it } from 'node:test';

import { citationsFromContexts } from './citation-guard.js';
import type { RetrievedChunk } from './ai-client.interface.js';

function chunk(
  partial: Pick<RetrievedChunk, 'chunkId'> & Partial<RetrievedChunk>,
): RetrievedChunk {
  return {
    documentId: partial.documentId ?? 'doc-1',
    documentName: partial.documentName ?? 'Doc',
    content: partial.content ?? 'body',
    score: partial.score ?? 1,
    pageNumber: partial.pageNumber ?? null,
    sourceUrl: partial.sourceUrl ?? null,
    metadata: partial.metadata ?? null,
    chunkId: partial.chunkId,
  };
}

describe('citationsFromContexts', () => {
  it('returns [] for empty input', () => {
    assert.deepEqual(citationsFromContexts([]), []);
  });

  it('only cites chunk ids present in input contexts', () => {
    const contexts = [
      chunk({ chunkId: 'a', content: 'alpha text' }),
      chunk({ chunkId: 'b', documentId: 'doc-2', content: 'beta' }),
    ];
    const citations = citationsFromContexts(contexts);
    const inputIds = new Set(contexts.map((c) => c.chunkId));
    for (const cite of citations) {
      assert.ok(
        inputIds.has(cite.chunkId),
        `citation chunkId ${cite.chunkId} not in input`,
      );
    }
    assert.equal(citations.length, 2);
    assert.equal(citations[0].index, 1);
    assert.match(citations[0].excerpt ?? '', /alpha/);
  });
});