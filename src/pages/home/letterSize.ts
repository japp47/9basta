/** How wide each letter runs in the `headline` cut, in em, measured in the browser. */
const GLYPH_EM: Readonly<Record<string, number>> = {
  A: 0.87, B: 0.73, C: 0.81, D: 0.78, E: 0.67, F: 0.63, G: 0.85, H: 0.83, I: 0.28,
  J: 0.43, K: 0.82, L: 0.57, M: 0.98, N: 0.84, O: 0.86, P: 0.7, Q: 0.88, R: 0.77,
  S: 0.73, T: 0.68, U: 0.78, V: 0.87, W: 1.14, X: 0.86, Y: 0.83, Z: 0.68, 0: 0.78,
  1: 0.42, 2: 0.63, 3: 0.68, 4: 0.72, 5: 0.67, 6: 0.71, 7: 0.63, 8: 0.69, 9: 0.71,
  ' ': 0.24,
};
const WIDEST_GLYPH_EM = 1.14;
const FILL_CQW = 88;

/** The size that makes a word in capitals span its `@container`, up to `max` container-width units. */
export function letterSize(word: string, max = 34): string {
  const em = [...word].reduce((sum, glyph) => sum + (GLYPH_EM[glyph] ?? WIDEST_GLYPH_EM), 0);
  return `${Math.min(FILL_CQW / Math.max(em, 1), max).toFixed(2)}cqw`;
}
