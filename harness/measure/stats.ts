/** The median and the quartiles of several runs' values. */
export type Spread = {median: number; p25: number; p75: number};

function quantile(sorted: number[], share: number): number {
  const position = (sorted.length - 1) * share;
  const below = Math.floor(position);
  const above = Math.ceil(position);
  return sorted[below] + (sorted[above] - sorted[below]) * (position - below);
}

export function spread(values: number[]): Spread {
  const sorted = values.toSorted((a, b) => a - b);
  return {median: quantile(sorted, 0.5), p25: quantile(sorted, 0.25), p75: quantile(sorted, 0.75)};
}
