const filteredIdSets = new WeakMap<string[], Set<string>>();

/** The store replaces result arrays instead of changing them in place. */
export function filteredIdSet(ids: string[]) {
  let set = filteredIdSets.get(ids);
  if (!set) {
    set = new Set(ids);
    filteredIdSets.set(ids, set);
  }
  return set;
}

export function score(value: string, search: string): number {
  return scoreNormalized(value.toLowerCase().trim(), search.toLowerCase().trim());
}

function scoreNormalized(value: string, search: string): number {
  if (search === "") return 1;
  if (value === search) return 1;

  // Exact match at start
  if (value.startsWith(search)) return 0.9;

  // Contains search
  if (value.includes(search)) return 0.7;

  // Fuzzy match
  let end = 0;
  for (let index = 0; index < search.length; index++) {
    const match = value.indexOf(search[index], end);
    if (match === -1) return 0;
    end = match + 1;
  }
  return Math.max(0.1, 0.5 - (end - search.length) * 0.05);
}

export function fuzzySearch(
  items: Map<string, { value: string; keywords?: string[] }>,
  search: string,
  filter?: (value: string, search: string, keywords?: string[]) => number,
): string[] {
  // Custom filters receive the original strings and may return arbitrary scores.
  const query = filter ? search : search.toLowerCase().trim();
  const searcher =
    filter ?? ((value: string) => scoreNormalized(value.toLowerCase().trim(), query));
  const results: Array<{ id: string; score: number }> = [];
  let sorted = true;
  let previousScore = Infinity;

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
      if (bestScore > previousScore) sorted = false;
      previousScore = bestScore;
      results.push({ id, score: bestScore });
    }
  }

  if (!sorted) results.sort((a, b) => b.score - a.score);
  return results.map((result) => result.id);
}
