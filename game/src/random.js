// CHAINLIGHT — seeded random numbers, so a screenshot scene can be replayed
// exactly with ?seed=N and a normal game still feels fresh every time.

/** Mulberry32: a small deterministic generator from one integer seed. */
export function createRandom(seed) {
  let state = (seed >>> 0) || 1;
  return function nextRandom() {
    state |= 0;
    state = (state + 0x6d2b79f5) | 0;
    let t = Math.imul(state ^ (state >>> 15), 1 | state);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** Pick one item from `items` using `random`. */
export function pickRandom(random, items) {
  return items[Math.floor(random() * items.length)];
}

/** A shuffled copy of `items`, using `random` (Fisher-Yates). */
export function shuffleCopy(random, items) {
  const copy = [...items];
  for (let i = copy.length - 1; i > 0; i -= 1) {
    const j = Math.floor(random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}
