# Search Quality Studio

Local-first tool for measuring and comparing RAG retrieval quality independently of answer generation.

## Features
- Ingest and chunk text/Markdown documents.
- Lexical retrieval with BM25.
- Semantic retrieval with local Ollama embeddings (`nomic-embed-text`).
- Evaluation metrics: Precision@K, Recall@K, MRR, NDCG@K.
- Experiment comparison with per-query regression detection.
- JSON export.

## Setup
1. Install Node.js 20+.
2. Install Ollama and pull `nomic-embed-text` for semantic retrieval:
   `ollama pull nomic-embed-text`
3. Install dependencies: none required.

## Run
```bash
npm test
npm start
```
Open http://127.0.0.1:3000.

## Tests
```bash
npm test
```

## Limitations
- Semantic retrieval requires a running Ollama instance.
- Sample corpus is small and synthetic.
- Embeddings are cached in memory only per server process.
- Retrieval is evaluated at document level.
