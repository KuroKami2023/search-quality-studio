const { parseDocument, parseText } = require('./parseDocument');
const { chunkDocument, chunkDocuments } = require('./chunkDocument');
const { detectDuplicates } = require('./detectDuplicates');

module.exports = {
  parseDocument,
  parseText,
  chunkDocument,
  chunkDocuments,
  detectDuplicates,
};
