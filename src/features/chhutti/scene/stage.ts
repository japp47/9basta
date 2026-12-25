import { MathUtils } from 'three';

/** The band and the hand that wears it, in the hand model's own units. */
export const BAND = { Y: -0.235, HEIGHT: 0.155, GAP: 0.004, THICKNESS: 0.007, TEXTURE_WIDTH: 3072, TEXTURE_HEIGHT: 552, THREAD_PX: 4 } as const;
/** Fingertips and the cut end of the arm. */
export const HAND = { TIP: 0.95, END: -2.3 } as const;

/** 0 to 1 with a small overshoot: a hand thrown up, not raised politely. */
export function throwUp(seconds: number, duration = 0.75): number {
  const t = MathUtils.clamp(seconds / duration, 0, 1);
  const back = 1.7;
  return 1 + (back + 1) * (t - 1) ** 3 + back * (t - 1) ** 2;
}
