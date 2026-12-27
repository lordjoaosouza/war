export function bestOf<Item>(items: readonly Item[], scoreOf: (item: Item) => number): Item | null {
  let best: Item | null = null;
  let highest = -Infinity;
  for (const item of items) {
    const score = scoreOf(item);
    if (score <= highest) continue;
    highest = score;
    best = item;
  }
  return best;
}
