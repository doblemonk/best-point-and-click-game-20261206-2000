// Seeded RNG (mulberry32) so the screenshot autopilot and the rain render
// the same way every run for a given seed.
export function mulberry32(seed) {
  let a = seed >>> 0;
  return function next() {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// Deterministic rain drops for one seed: x, length, speed, drift.
export function rainDrops(seed, count, w, h) {
  const rnd = mulberry32(seed);
  const drops = [];
  for (let i = 0; i < count; i++) {
    drops.push({
      x: rnd() * w,
      y: rnd() * h,
      len: 10 + rnd() * 18,
      speed: 420 + rnd() * 260,
      drift: -30 - rnd() * 40,
    });
  }
  return drops;
}
