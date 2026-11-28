function uniqueInOrder(values) {
  const seen = new Set();
  const result = [];
  for (const value of values) {
    if (!seen.has(value)) {
      seen.add(value);
      result.push(value);
    }
  }
  return result;
}

function precisionAtK(relevant, retrieved, k) {
  const top = retrieved.slice(0, k);
  if (top.length === 0) return 0;
  const relevantSet = new Set(relevant);
  const hits = top.filter((id) => relevantSet.has(id)).length;
  return hits / top.length;
}

function recallAtK(relevant, retrieved, k) {
  if (relevant.length === 0) return 0;
  const top = retrieved.slice(0, k);
  const relevantSet = new Set(relevant);
  const hits = uniqueInOrder(top).filter((id) => relevantSet.has(id)).length;
  return hits / relevant.length;
}

function reciprocalRank(relevant, retrieved) {
  const relevantSet = new Set(relevant);
  for (let i = 0; i < retrieved.length; i += 1) {
    if (relevantSet.has(retrieved[i])) {
      return 1 / (i + 1);
    }
  }
  return 0;
}

function dcgAtK(relevanceById, retrieved, k) {
  let dcg = 0;
  retrieved.slice(0, k).forEach((id, index) => {
    const relevance = relevanceById.get(id) || 0;
    const gain = Math.pow(2, relevance) - 1;
    const discount = Math.log2(index + 2);
    dcg += gain / discount;
  });
  return dcg;
}

function ndcgAtK(relevanceMap, retrieved, k) {
  const relevanceById = relevanceMap instanceof Map ? relevanceMap : new Map(Object.entries(relevanceMap || {}));
  const dcg = dcgAtK(relevanceById, retrieved, k);
  const idealRelevances = [...relevanceById.values()].sort((a, b) => b - a).slice(0, k);
  let idcg = 0;
  idealRelevances.forEach((relevance, index) => {
    const gain = Math.pow(2, relevance) - 1;
    const discount = Math.log2(index + 2);
    idcg += gain / discount;
  });
  if (idcg === 0) return 0;
  return dcg / idcg;
}

function evaluateQuery(relevantItems, retrievedIds, k) {
  const relevantIds = relevantItems.map((item) => (typeof item === 'string' ? item : item.id));
  const relevanceMap = new Map(
    relevantItems.map((item) => [typeof item === 'string' ? item : item.id, typeof item === 'string' ? 1 : (item.grade || 1)])
  );
  const retrievedDocIds = uniqueInOrder(retrievedIds);
  return {
    precisionAtK: precisionAtK(relevantIds, retrievedDocIds, k),
    recallAtK: recallAtK(relevantIds, retrievedDocIds, k),
    reciprocalRank: reciprocalRank(relevantIds, retrievedDocIds),
    ndcgAtK: ndcgAtK(relevanceMap, retrievedDocIds, k),
  };
}

module.exports = {
  precisionAtK,
  recallAtK,
  reciprocalRank,
  ndcgAtK,
  evaluateQuery,
  uniqueInOrder,
};
