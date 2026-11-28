const { cosineSimilarity } = require('./embeddings');

class SemanticIndex {
  constructor(embedder) {
    this.embedder = embedder;
    this.chunks = [];
    this.vectors = [];
    this.built = false;
  }

  async addDocuments(chunks) {
    this.chunks = chunks.map((chunk) => ({ ...chunk }));
    this.vectors = await this.embedder.embedMany(this.chunks.map((chunk) => chunk.text));
    this.built = true;
  }

  async search(query, k = 10) {
    if (!this.built) throw new Error('Semantic index is not built');
    const queryVector = await this.embedder.embed(query);
    const scored = this.chunks.map((chunk, index) => ({
      id: chunk.id,
      documentId: chunk.documentId,
      score: cosineSimilarity(queryVector, this.vectors[index]),
      document: chunk,
    }));
    scored.sort((a, b) => b.score - a.score || a.id.localeCompare(b.id));
    return scored.slice(0, k);
  }
}

module.exports = { SemanticIndex };
