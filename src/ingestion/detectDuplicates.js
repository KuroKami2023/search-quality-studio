function detectDuplicates(documents) {
  const seen = new Map();
  const duplicates = [];
  for (const doc of documents) {
    const hash = doc.metadata && doc.metadata.contentHash ? doc.metadata.contentHash : doc.text;
    if (seen.has(hash)) {
      duplicates.push({ id: doc.id, duplicateOf: seen.get(hash) });
    } else {
      seen.set(hash, doc.id);
    }
  }
  return duplicates;
}

module.exports = { detectDuplicates };
