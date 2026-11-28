const fs = require('fs');
const path = require('path');
const { loadSampleChunks } = require('./data/loadSample');
const { BM25Index } = require('./retrieval/bm25');
const { OllamaEmbedder } = require('./retrieval/embeddings');
const { SemanticIndex } = require('./retrieval/semantic');
const { runExperiment, compareExperiments } = require('./experiments/runExperiment');

async function main() {
  const dataset = JSON.parse(fs.readFileSync(path.join(__dirname, '..', 'data', 'dataset.json'), 'utf8'));
  const chunks = loadSampleChunks({ chunkSize: 400, overlap: 60 });

  const bm25 = new BM25Index();
  bm25.addDocuments(chunks);

  const embedder = new OllamaEmbedder();
  const semantic = new SemanticIndex(embedder);
  await semantic.addDocuments(chunks);

  const bm25Retriever = { search: (query, k) => bm25.search(query, k) };
  const semanticRetriever = { search: (query, k) => semantic.search(query, k) };

  const bm25Result = await runExperiment({ name: 'bm25', dataset, retriever: bm25Retriever, k: dataset.k });
  const semanticResult = await runExperiment({ name: 'semantic', dataset, retriever: semanticRetriever, k: dataset.k });
  const comparison = compareExperiments(bm25Result, semanticResult);

  const output = { bm25: bm25Result.aggregate, semantic: semanticResult.aggregate, comparison };
  console.log(JSON.stringify(output, null, 2));

  fs.writeFileSync(path.join(__dirname, '..', 'data', 'sample-results.json'), JSON.stringify({ bm25Result, semanticResult, comparison }, null, 2));
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
