# Architecture

Flow: document parsing -> chunking -> retrieval index -> experiment runner -> metrics -> comparison/export.

Modules:
- `src/ingestion`: parsing, chunking, duplicate detection.
- `src/retrieval`: BM25, embeddings client, semantic index.
- `src/evaluation`: ranking metrics.
- `src/experiments`: experiment execution and comparison.
- `src/server.js`: HTTP API and static UI.
- `public/`: browser interface.

Core logic has no UI dependencies. The server builds indexes per chunk configuration and caches them in memory.
