// Deterministic pseudo-random numbers so the synthetic data is identical on
// the server render and in the browser, and across reloads.

export function rng(seed: string): () => number {
  let h = 1779033703 ^ seed.length;
  for (let i = 0; i < seed.length; i++) {
    h = Math.imul(h ^ seed.charCodeAt(i), 3432918353);
    h = (h << 13) | (h >>> 19);
  }
  return () => {
    h = Math.imul(h ^ (h >>> 16), 2246822507);
    h = Math.imul(h ^ (h >>> 13), 3266489909);
    h ^= h >>> 16;
    return (h >>> 0) / 4294967296;
  };
}

export function pick<T>(r: () => number, xs: readonly T[]): T {
  return xs[Math.floor(r() * xs.length)];
}

export function int(r: () => number, lo: number, hi: number): number {
  return lo + Math.floor(r() * (hi - lo + 1));
}

/** The prototype's fixed "today", so screens are reproducible. */
export const TODAY = "2026-12-01";

export function daysAgo(n: number, hour = 9, minute = 0): string {
  const d = new Date(`${TODAY}T00:00:00Z`);
  d.setUTCDate(d.getUTCDate() - n);
  d.setUTCHours(hour - 8, minute); // approx. local morning in Manila
  return d.toISOString();
}

export function daysAhead(n: number, hour = 9, minute = 0): string {
  return daysAgo(-n, hour, minute);
}
