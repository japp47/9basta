import type { CharmId } from '@/constants/jaali';

/**
 * The front of the Jaali in scene units, x from the middle and y up from the bag's centre. The flat drawing and
 * the 3D model both read these numbers, so the two bags always match.
 */
export interface Point {
  x: number;
  y: number;
}

export const SLOT = { WIDTH: 0.07, HEIGHT: 0.17 } as const;
const SLOT_COLUMNS = [-0.42, -0.21, 0, 0.21, 0.42] as const;
const SLOT_ROWS = [0.26, 0, -0.26, -0.52] as const;

export const SLOTS: readonly Point[] = SLOT_ROWS.flatMap((y) => SLOT_COLUMNS.map((x) => ({ x, y })));

/** The panel the slots are cut in. */
export const PANEL = { TOP: 0.47, BOTTOM: -1.0, HALF_TOP: 0.585, HALF_BOTTOM: 0.625, RADIUS: 0.12 } as const;

/** Each charm has its own place, so adding one never moves the others. */
export const CHARM_SPOT: Record<CharmId, Point> = {
  chai: { x: -0.35, y: 0.13 },
  train: { x: 0.02, y: 0.17 },
  patang: { x: 0.38, y: 0.1 },
  kamal: { x: -0.33, y: -0.42 },
  auto: { x: 0.02, y: -0.33 },
  rocket: { x: 0.37, y: -0.42 },
};
export const CHARM_SIZE = 0.36;

/** The Gathri pressed into the lower corner of the panel. */
export const DEBOSS = { x: 0.43, y: -0.8, size: 0.24 } as const;
