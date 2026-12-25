/** Small motion helpers, for code that runs before (or without) three.js. */
export function clamp(value: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, value));
}

/** Eases towards a target at the same speed on every screen, however many frames it draws. */
export function damp(from: number, to: number, speed: number, delta: number): number {
  return to + (from - to) * Math.exp(-speed * delta);
}

export function smoothstep(value: number, from: number, to: number): number {
  const t = clamp((value - from) / (to - from), 0, 1);
  return t * t * (3 - 2 * t);
}
