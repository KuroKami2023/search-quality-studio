# Interview Notes

- Problem: know whether retrieval changes improve relevant document retrieval.
- Architecture separates ingestion, retrieval, metrics, experiments, and presentation.
- Trade-offs: local Ollama embeddings require a service; BM25 is dependency-free and deterministic.
- Validation: 10 automated tests plus an end-to-end sample run.
- Failure cases: no relevant documents, missing embedding service, invalid chunk settings.
- Production improvements: persistent vector store, dataset versioning, CI regression gates, async ingestion.
