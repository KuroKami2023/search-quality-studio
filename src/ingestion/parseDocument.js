const fs = require('fs');
const path = require('path');
const crypto = require('crypto');

function sha256(value) {
  return crypto.createHash('sha256').update(value).digest('hex');
}

function parseDocument(filePath, options = {}) {
  if (!fs.existsSync(filePath)) {
    throw new Error(`Document not found: ${filePath}`);
  }
  const stat = fs.statSync(filePath);
  if (!stat.isFile()) {
    throw new Error(`Not a file: ${filePath}`);
  }
  const extension = path.extname(filePath).toLowerCase();
  if (!['.txt', '.md', '.markdown'].includes(extension)) {
    throw new Error(`Unsupported file type: ${extension}`);
  }
  const raw = fs.readFileSync(filePath, 'utf8');
  const text = raw.replace(/\r\n/g, '\n').trim();
  if (!text) {
    throw new Error(`Empty document: ${filePath}`);
  }
  const titleMatch = text.match(/^#\s+(.+)$/m);
  const title = titleMatch ? titleMatch[1].trim() : path.basename(filePath, extension);
  const id = options.id || sha256(filePath).slice(0, 16);
  return {
    id,
    source: filePath,
    title,
    text,
    metadata: {
      path: filePath,
      extension,
      size: stat.size,
      contentHash: sha256(text),
      ...options.metadata,
    },
  };
}

function parseText(text, options = {}) {
  const normalized = String(text || '').replace(/\r\n/g, '\n').trim();
  if (!normalized) {
    throw new Error('Document text is empty');
  }
  const titleMatch = normalized.match(/^#\s+(.+)$/m);
  const title = options.title || (titleMatch ? titleMatch[1].trim() : 'Untitled');
  const id = options.id || sha256(normalized).slice(0, 16);
  return {
    id,
    source: options.source || 'inline',
    title,
    text: normalized,
    metadata: {
      contentHash: sha256(normalized),
      ...options.metadata,
    },
  };
}

module.exports = { parseDocument, parseText, sha256 };
