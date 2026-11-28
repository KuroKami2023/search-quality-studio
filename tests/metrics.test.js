const { test } = require('node:test');
const assert = require('node:assert/strict');
const { precisionAtK, recallAtK, reciprocalRank, ndcgAtK, evaluateQuery } = require('../src/evaluation/metrics');

test('precisionAtK counts hits in top k', () => {
  assert.equal(precisionAtK(['a', 'b'], ['a', 'x', 'b'], 2), 0.5);
  assert.equal(precisionAtK(['a'], [], 5), 0);
});

test('recallAtK handles missing relevant docs', () => {
  assert.equal(recallAtK(['a', 'b'], ['a'], 5), 0.5);
  assert.equal(recallAtK([], ['a'], 5), 0);
});

test('reciprocalRank returns first relevant reciprocal', () => {
  assert.equal(reciprocalRank(['b'], ['x', 'b', 'a']), 0.5);
  assert.equal(reciprocalRank(['z'], ['a', 'b']), 0);
});

test('ndcgAtK perfect ranking is 1', () => {
  const map = new Map([['a', 2], ['b', 1]]);
  assert.equal(ndcgAtK(map, ['a', 'b'], 2), 1);
});

test('evaluateQuery handles no relevant documents', () => {
  const result = evaluateQuery([], ['a', 'b'], 3);
  assert.equal(result.precisionAtK, 0);
  assert.equal(result.recallAtK, 0);
  assert.equal(result.ndcgAtK, 0);
});
