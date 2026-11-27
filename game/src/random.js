// A small seeded random number generator (mulberry32). The game uses it for
// every spawn, so a fixed seed replays the exact same run — that is what
// makes the screenshots reproducible.
export function makeRandom(seed) {
  let state = seed >>> 0;
  function next() {
    state = (state + 0x6d2b79f5) >>> 0;
    let t = state;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  }
  return {
    next,
    // A float in [min, max).
    range(min, max) {
      return min + next() * (max - min);
    },
    // An integer in [min, max] inclusive.
    int(min, max) {
      return Math.floor(min + next() * (max - min + 1));
    },
    // True with probability p.
    chance(p) {
      return next() < p;
    },
    // One entry of a weighted table: { name: weight, ... }.
    weighted(table) {
      let total = 0;
      for (const key of Object.keys(table)) total += table[key];
      let roll = next() * total;
      for (const key of Object.keys(table)) {
        roll -= table[key];
        if (roll <= 0) return key;
      }
      return Object.keys(table)[0];
    },
  };
}
