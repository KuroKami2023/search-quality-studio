const { test } = require('node:test');
const assert = require('node:assert/strict');
const { runExperiment, compareExperiments } = require('../src/experiments/runExperiment');

test('runExperiment aggregates metrics', async () => {
  const dataset = {
    name: 'test',
    queries: [
      { id: 'q1', text: 'refund', relevant: [{ id: 'a', grade: 1 }] },
    ],
  };
  const retriever = { search: async () => [{ documentId: 'a' }] };
  const result = await runExperiment({ dataset, retriever, k: 3 });
  assert.equal(result.queryCount, 1);
  assert.equal(result.aggregate.recallAtK, 1);
});

test('compareExperiments reports deltas', () => {
  const baseline = { name: 'base', aggregate: { precisionAtK: 0.5, recallAtK: 0.5, mrr: 0.5, ndcgAtK: 0.5 }, perQuery: [{ queryId: 'q1', metrics: { ndcgAtK: 0.5 } }] };
  const candidate = { name: 'cand', aggregate: { precisionAtK: 0.8, recallAtK: 0.8, mrr: 0.8, ndcgAtK: 0.8 }, perQuery: [{ queryId: 'q1', metrics: { ndcgAtK: 0.8 } }] };
  const comparison = compareExperiments(baseline, candidate);
  assert.ok(comparison.deltas.ndcgAtK > 0);
  assert.equal(comparison.improvedQueries.length, 1);
});
