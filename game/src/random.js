// A small seeded random generator: a fixed seed always gives the same play.
export function makeRandom(seed) {
  let a = (seed >>> 0) || 1;
  // Mix the seed so nearby seeds give unrelated streams.
  a ^= a << 13; a ^= a >>> 17; a ^= a << 5; a >>>= 0;
  let s = a;
  function next() {
    s |= 0; s = (s + 0x6d2b79f5) | 0;
    let t = Math.imul(s ^ (s >>> 15), 1 | s);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  }
  return {
    next,
    int(min, max) { return min + Math.floor(next() * (max - min + 1)); },
    pick(list) { return list[Math.floor(next() * list.length)]; },
    chance(p) { return next() < p; },
  };
}
