const path = require('path');
const fs = require('fs');
const { parseDocument } = require('../ingestion/parseDocument');
const { chunkDocuments } = require('../ingestion/chunkDocument');

const CORPUS_DIR = path.join(__dirname, '..', '..', 'data', 'sample-corpus');

function loadSampleDocuments() {
  const files = fs.readdirSync(CORPUS_DIR)
    .filter((file) => file.endsWith('.md'))
    .sort();
  return files.map((file) => {
    const slug = path.basename(file, path.extname(file));
    return parseDocument(path.join(CORPUS_DIR, file), { id: slug });
  });
}

function loadSampleChunks(options) {
  return chunkDocuments(loadSampleDocuments(), options || { chunkSize: 400, overlap: 60 });
}

module.exports = { loadSampleDocuments, loadSampleChunks, CORPUS_DIR };
