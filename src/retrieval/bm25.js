function tokenize(text) {
  return String(text || '')
    .toLowerCase()
    .replace(/[^a-z0-9\s]/g, ' ')
    .split(/\s+/)
    .filter(Boolean);
}

class BM25Index {
  constructor(options = {}) {
    this.k1 = options.k1 || 1.5;
    this.b = options.b || 0.75;
    this.documents = [];
    this.docTokens = [];
    this.docFreq = new Map();
    this.avgDocLength = 0;
    this.built = false;
  }

  addDocuments(docs) {
    this.documents = docs.map((doc) => ({ ...doc }));
    this.build();
  }

  build() {
    this.docTokens = this.documents.map((doc) => tokenize(doc.text));
    const lengths = this.docTokens.map((tokens) => tokens.length);
    const total = lengths.reduce((sum, n) => sum + n, 0);
    this.avgDocLength = this.documents.length ? total / this.documents.length : 0;

    this.docFreq = new Map();
    for (const tokens of this.docTokens) {
      const unique = new Set(tokens);
      for (const term of unique) {
        this.docFreq.set(term, (this.docFreq.get(term) || 0) + 1);
      }
    }
    this.built = true;
  }

  idf(term) {
    const n = this.documents.length;
    const df = this.docFreq.get(term) || 0;
    return Math.log(1 + (n - df + 0.5) / (df + 0.5));
  }

  score(query, docIndex) {
    const queryTokens = tokenize(query);
    const tokens = this.docTokens[docIndex];
    const docLength = tokens.length;
    const termFreq = new Map();
    for (const token of tokens) {
      termFreq.set(token, (termFreq.get(token) || 0) + 1);
    }
    let total = 0;
    for (const term of queryTokens) {
      const tf = termFreq.get(term) || 0;
      if (tf === 0) continue;
      const idf = this.idf(term);
      const numerator = tf * (this.k1 + 1);
      const denominator = tf + this.k1 * (1 - this.b + this.b * (docLength / (this.avgDocLength || 1)));
      total += idf * (numerator / denominator);
    }
    return total;
  }

  search(query, k = 10) {
    if (!this.built) this.build();
    const scored = this.documents.map((doc, index) => ({
      id: doc.id,
      documentId: doc.documentId,
      score: this.score(query, index),
      document: doc,
    }));
    scored.sort((a, b) => b.score - a.score || a.id.localeCompare(b.id));
    return scored.slice(0, k);
  }
}

module.exports = { BM25Index, tokenize };
