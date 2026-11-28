const http = require('http');
const fs = require('fs');
const path = require('path');
const url = require('url');

const { loadSampleChunks } = require('./data/loadSample');
const { BM25Index, tokenize } = require('./retrieval/bm25');
const { OllamaEmbedder } = require('./retrieval/embeddings');
const { SemanticIndex } = require('./retrieval/semantic');
const { runExperiment, compareExperiments } = require('./experiments/runExperiment');

const PORT = process.env.PORT || 3000;
const ROOT = path.join(__dirname, '..');
const PUBLIC = path.join(ROOT, 'public');

const cache = new Map();

function sendJson(res, status, data) {
  res.writeHead(status, { 'Content-Type': 'application/json' });
  res.end(JSON.stringify(data));
}

function sendFile(res, filePath) {
  if (!fs.existsSync(filePath)) {
    res.writeHead(404);
    res.end('Not found');
    return;
  }
  const ext = path.extname(filePath).toLowerCase();
  const types = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json' };
  res.writeHead(200, { 'Content-Type': types[ext] || 'text/plain' });
  fs.createReadStream(filePath).pipe(res);
}

async function buildIndexes(chunkSize, overlap) {
  const key = `${chunkSize}:${overlap}`;
  if (cache.has(key)) return cache.get(key);
  const chunks = loadSampleChunks({ chunkSize, overlap });
  const bm25 = new BM25Index();
  bm25.addDocuments(chunks);
  const embedder = new OllamaEmbedder();
  const semantic = new SemanticIndex(embedder);
  await semantic.addDocuments(chunks);
  const value = { chunks, bm25, semantic };
  cache.set(key, value);
  return value;
}

async function handleApi(req, res, pathname) {
  if (pathname === '/api/dataset' && req.method === 'GET') {
    const dataset = JSON.parse(fs.readFileSync(path.join(ROOT, 'data', 'dataset.json'), 'utf8'));
    return sendJson(res, 200, dataset);
  }

  if (pathname === '/api/chunks' && req.method === 'GET') {
    const params = new URLSearchParams(url.parse(req.url).query || '');
    const chunkSize = Number(params.get('chunkSize')) || 400;
    const overlap = Number(params.get('overlap')) || 60;
    const { chunks } = await buildIndexes(chunkSize, overlap);
    return sendJson(res, 200, { chunkSize, overlap, count: chunks.length, chunks });
  }

  if (pathname === '/api/evaluate' && req.method === 'POST') {
    let body = '';
    req.on('data', (chunk) => { body += chunk; });
    req.on('end', async () => {
      try {
        const input = JSON.parse(body || '{}');
        const retrieverName = input.retriever || 'bm25';
        const k = Number(input.k) || 5;
        const chunkSize = Number(input.chunkSize) || 400;
        const overlap = Number(input.overlap) || 60;
        const { bm25, semantic } = await buildIndexes(chunkSize, overlap);
        const dataset = JSON.parse(fs.readFileSync(path.join(ROOT, 'data', 'dataset.json'), 'utf8'));
        const retriever = retrieverName === 'semantic'
          ? { search: (query, limit) => semantic.search(query, limit) }
          : { search: (query, limit) => bm25.search(query, limit) };
        const result = await runExperiment({ name: retrieverName, dataset, retriever, k });
        sendJson(res, 200, result);
      } catch (error) {
        sendJson(res, 500, { error: error.message });
      }
    });
    return;
  }

  if (pathname === '/api/search' && req.method === 'POST') {
    let body = '';
    req.on('data', (chunk) => { body += chunk; });
    req.on('end', async () => {
      try {
        const input = JSON.parse(body || '{}');
        const query = String(input.query || '').trim();
        if (!query) throw new Error('Query is required');
        const retrieverName = input.retriever || 'bm25';
        const k = Number(input.k) || 5;
        const chunkSize = Number(input.chunkSize) || 400;
        const overlap = Number(input.overlap) || 60;
        const { chunks, bm25, semantic } = await buildIndexes(chunkSize, overlap);
        const retriever = retrieverName === 'semantic'
          ? { search: (q, limit) => semantic.search(q, limit) }
          : { search: (q, limit) => bm25.search(q, limit) };
        const results = await retriever.search(query, k);
        const queryTerms = tokenize(query);
        const items = results.map((result) => {
          const matchedTerms = retrieverName === 'bm25'
            ? queryTerms.filter((term) => tokenize(result.document.text).includes(term))
            : [];
          const reason = retrieverName === 'semantic'
            ? `Semantic similarity score ${result.score.toFixed(3)}`
            : matchedTerms.length
              ? `Matched terms: ${matchedTerms.join(', ')}`
              : 'Ranked by BM25 lexical score';
          return {
            chunkId: result.id,
            documentId: result.documentId,
            title: result.document.metadata && result.document.metadata.title,
            score: result.score,
            snippet: result.document.text.slice(0, 240),
            reason,
          };
        });
        sendJson(res, 200, { query, retriever: retrieverName, k, results: items });
      } catch (error) {
        sendJson(res, 500, { error: error.message });
      }
    });
    return;
  }

  if (pathname === '/api/compare' && req.method === 'POST') {
    let body = '';
    req.on('data', (chunk) => { body += chunk; });
    req.on('end', async () => {
      try {
        const input = JSON.parse(body || '{}');
        const k = Number(input.k) || 5;
        const chunkSize = Number(input.chunkSize) || 400;
        const overlap = Number(input.overlap) || 60;
        const dataset = JSON.parse(fs.readFileSync(path.join(ROOT, 'data', 'dataset.json'), 'utf8'));
        const { bm25, semantic } = await buildIndexes(chunkSize, overlap);
        const configA = input.configA || { retriever: 'bm25' };
        const configB = input.configB || { retriever: 'semantic' };
        const makeRetriever = (config) => config.retriever === 'semantic'
          ? { search: (query, limit) => semantic.search(query, limit) }
          : { search: (query, limit) => bm25.search(query, limit) };
        const resultA = await runExperiment({ name: configA.retriever, dataset, retriever: makeRetriever(configA), k });
        const resultB = await runExperiment({ name: configB.retriever, dataset, retriever: makeRetriever(configB), k });
        const comparison = compareExperiments(resultA, resultB);
        const better = comparison.deltas.ndcgAtK >= 0 ? resultB.name : resultA.name;
        const delta = Math.abs(comparison.deltas.ndcgAtK);
        const summary = `${better} performed better on the sample test set by ${delta.toFixed(3)} NDCG@${k}. ${comparison.improvedQueries.length} queries improved and ${comparison.regressedQueries.length} regressed.`;
        sendJson(res, 200, { resultA, resultB, comparison, summary });
      } catch (error) {
        sendJson(res, 500, { error: error.message });
      }
    });
    return;
  }

  sendJson(res, 404, { error: 'Not found' });
}

const server = http.createServer(async (req, res) => {
  const parsed = url.parse(req.url);
  const pathname = parsed.pathname;
  if (pathname.startsWith('/api/')) {
    try {
      await handleApi(req, res, pathname);
    } catch (error) {
      sendJson(res, 500, { error: error.message });
    }
    return;
  }
  const relative = pathname === '/' ? '/index.html' : pathname;
  sendFile(res, path.join(PUBLIC, relative));
});

server.listen(PORT, () => {
  console.log(`RAG Evaluation Lab running at http://127.0.0.1:${PORT}`);
});
