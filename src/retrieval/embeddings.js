const crypto = require('crypto');

function sha256(value) {
  return crypto.createHash('sha256').update(value).digest('hex');
}

class OllamaEmbedder {
  constructor(options = {}) {
    this.baseUrl = options.baseUrl || process.env.OLLAMA_BASE_URL || 'http://127.0.0.1:11434';
    this.model = options.model || process.env.OLLAMA_EMBED_MODEL || 'nomic-embed-text';
    this.cache = new Map();
  }

  async embed(text) {
    if (this.cache.has(text)) return this.cache.get(text);
    const response = await fetch(`${this.baseUrl}/api/embeddings`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ model: this.model, prompt: text }),
    });
    if (!response.ok) {
      throw new Error(`Ollama embedding failed: ${response.status} ${response.statusText}`);
    }
    const data = await response.json();
    if (!Array.isArray(data.embedding)) {
      throw new Error('Ollama response did not include an embedding array');
    }
    this.cache.set(text, data.embedding);
    return data.embedding;
  }

  async embedMany(texts) {
    const result = [];
    for (const text of texts) {
      result.push(await this.embed(text));
    }
    return result;
  }
}

function cosineSimilarity(a, b) {
  if (!a || !b || a.length !== b.length) return 0;
  let dot = 0;
  let normA = 0;
  let normB = 0;
  for (let i = 0; i < a.length; i += 1) {
    dot += a[i] * b[i];
    normA += a[i] * a[i];
    normB += b[i] * b[i];
  }
  if (normA === 0 || normB === 0) return 0;
  return dot / (Math.sqrt(normA) * Math.sqrt(normB));
}

module.exports = { OllamaEmbedder, cosineSimilarity, sha256 };
