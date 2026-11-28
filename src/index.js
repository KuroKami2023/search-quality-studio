const ingestion = require('./ingestion');
const retrieval = {
  BM25Index: require('./retrieval/bm25').BM25Index,
  OllamaEmbedder: require('./retrieval/embeddings').OllamaEmbedder,
  SemanticIndex: require('./retrieval/semantic').SemanticIndex,
  cosineSimilarity: require('./retrieval/embeddings').cosineSimilarity,
};
const evaluation = require('./evaluation/metrics');
const experiments = require('./experiments/runExperiment');

module.exports = { ingestion, retrieval, evaluation, experiments };
