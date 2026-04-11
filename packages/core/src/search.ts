export function score(value: string, search: string): number {
  value = value.toLowerCase().trim();
  search = search.toLowerCase().trim();

  if (search === "") return 1;
  if (value === search) return 1;

  // Exact match at start
  if (value.startsWith(search)) return 0.9;

  // Contains search
  if (value.includes(search)) return 0.7;

  // Fuzzy match
  let searchIdx = 0;
  let valueIdx = 0;
  let matchedCount = 0;

  while (searchIdx < search.length && valueIdx < value.length) {
    if (search[searchIdx] === value[valueIdx]) {
      searchIdx++;
      matchedCount++;
    }
    valueIdx++;
  }

  if (searchIdx === search.length) {
    // All characters matched - calculate score based on how spread out they were
    const spread = valueIdx - matchedCount;
    return Math.max(0.1, 0.5 - spread * 0.05);
  }

  return 0;
}

export function fuzzySearch(
  items: Map<string, { value: string; keywords?: string[] }>,
  search: string,
  filter?: (value: string, search: string, keywords?: string[]) => number,
): string[] {
  const searcher = filter ?? score;
  const results: Array<{ id: string; score: number }> = [];

  for (const [id, item] of items) {
    let bestScore = searcher(item.value, search, item.keywords);

    if (item.keywords) {
      for (const keyword of item.keywords) {
        const keywordScore = searcher(keyword, search);
        if (keywordScore > bestScore) {
          bestScore = keywordScore;
        }
      }
    }

    if (bestScore > 0) {
      results.push({ id, score: bestScore });
    }
  }

  results.sort((a, b) => b.score - a.score);
  return results.map((result) => result.id);
}
