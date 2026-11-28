const { evaluateQuery, uniqueInOrder } = require('../evaluation/metrics');

function toRetrievedDocIds(searchResults) {
  return uniqueInOrder(searchResults.map((result) => result.documentId || result.document && result.document.documentId || result.id));
}

async function runExperiment({ name, dataset, retriever, k = 5 }) {
  if (!dataset || !Array.isArray(dataset.queries)) {
    throw new Error('dataset.queries must be an array');
  }
  const perQuery = [];
  for (const query of dataset.queries) {
    const results = await retriever.search(query.text, k);
    const retrievedIds = toRetrievedDocIds(results);
    const metrics = evaluateQuery(query.relevant || [], retrievedIds, k);
    perQuery.push({
      queryId: query.id,
      query: query.text,
      retrievedIds,
      metrics,
    });
  }
  const aggregate = {
    precisionAtK: average(perQuery.map((item) => item.metrics.precisionAtK)),
    recallAtK: average(perQuery.map((item) => item.metrics.recallAtK)),
    mrr: average(perQuery.map((item) => item.metrics.reciprocalRank)),
    ndcgAtK: average(perQuery.map((item) => item.metrics.ndcgAtK)),
  };
  return { name: name || dataset.name || 'experiment', k, queryCount: perQuery.length, aggregate, perQuery };
}

function average(values) {
  if (!values.length) return 0;
  return values.reduce((sum, value) => sum + value, 0) / values.length;
}

function compareExperiments(baseline, candidate) {
  const metricNames = ['precisionAtK', 'recallAtK', 'mrr', 'ndcgAtK'];
  const deltas = {};
  for (const metric of metricNames) {
    deltas[metric] = candidate.aggregate[metric] - baseline.aggregate[metric];
  }
  const regressedQueries = [];
  const improvedQueries = [];
  const baselineById = new Map(baseline.perQuery.map((item) => [item.queryId, item]));
  for (const candidateQuery of candidate.perQuery) {
    const baseQuery = baselineById.get(candidateQuery.queryId);
    if (!baseQuery) continue;
    const baseScore = baseQuery.metrics.ndcgAtK;
    const candidateScore = candidateQuery.metrics.ndcgAtK;
    if (candidateScore < baseScore) {
      regressedQueries.push({
        queryId: candidateQuery.queryId,
        baseline: baseScore,
        candidate: candidateScore,
      });
    } else if (candidateScore > baseScore) {
      improvedQueries.push({
        queryId: candidateQuery.queryId,
        baseline: baseScore,
        candidate: candidateScore,
      });
    }
  }
  return { baseline: baseline.name, candidate: candidate.name, deltas, regressedQueries, improvedQueries };
}

module.exports = { runExperiment, compareExperiments };
