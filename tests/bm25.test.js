const { test } = require('node:test');
const assert = require('node:assert/strict');
const { BM25Index } = require('../src/retrieval/bm25');

test('BM25 ranks relevant document first', () => {
  const index = new BM25Index();
  index.addDocuments([
    { id: 'a', documentId: 'a', text: 'refund policy thirty days' },
    { id: 'b', documentId: 'b', text: 'shipping express delivery' },
  ]);
  const results = index.search('refund days', 2);
  assert.equal(results[0].id, 'a');
});
