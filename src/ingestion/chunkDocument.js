function chunkDocument(document, options = {}) {
  const chunkSize = Number(options.chunkSize) || 500;
  const overlap = Number(options.overlap) || 80;
  if (chunkSize <= 0) throw new Error('chunkSize must be positive');
  if (overlap < 0 || overlap >= chunkSize) throw new Error('overlap must be >= 0 and < chunkSize');
  const text = document.text;
  const chunks = [];
  let start = 0;
  let index = 0;
  while (start < text.length) {
    const end = Math.min(start + chunkSize, text.length);
    const chunkText = text.slice(start, end).trim();
    if (chunkText) {
      chunks.push({
        id: `${document.id}#chunk-${index}`,
        documentId: document.id,
        index,
        text: chunkText,
        startOffset: start,
        endOffset: end,
        metadata: {
          title: document.title,
          source: document.source,
          ...document.metadata,
        },
      });
    }
    if (end === text.length) break;
    start = end - overlap;
    index += 1;
  }
  if (chunks.length === 0) {
    throw new Error(`No chunks produced for document ${document.id}`);
  }
  return chunks;
}

function chunkDocuments(documents, options) {
  return documents.flatMap((document) => chunkDocument(document, options));
}

module.exports = { chunkDocument, chunkDocuments };
