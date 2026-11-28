const { test } = require('node:test');
const assert = require('node:assert/strict');
const { parseText } = require('../src/ingestion/parseDocument');
const { chunkDocument } = require('../src/ingestion/chunkDocument');

test('chunkDocument creates overlapping chunks', () => {
  const doc = parseText('a'.repeat(120), { id: 'doc1' });
  const chunks = chunkDocument(doc, { chunkSize: 50, overlap: 10 });
  assert.ok(chunks.length >= 3);
  assert.equal(chunks[0].id, 'doc1#chunk-0');
  assert.ok(chunks[1].startOffset < 50);
});

test('chunkDocument rejects invalid overlap', () => {
  const doc = parseText('hello world', { id: 'doc2' });
  assert.throws(() => chunkDocument(doc, { chunkSize: 5, overlap: 5 }));
});
