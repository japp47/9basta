import { Vector3, type BufferGeometry } from 'three';
import { frontZ, skin } from './bodyShape';
import { frontPoint, type SurfacePoint } from './ribbon';

/** The Core's front pocket: soft, a little full, with rounded corners. Sizes in scene units. */
export const POCKET = { HALF_WIDTH: 0.56, TOP: 0.02, BOTTOM: -1.02, RADIUS: 0.17, DEPTH: 0.1, BELLY: 0.045 } as const;

const MIDDLE = (POCKET.TOP + POCKET.BOTTOM) / 2;
const HALF_HEIGHT = (POCKET.TOP - POCKET.BOTTOM) / 2;
/** Higher is squarer: the wall rises fast, then the face is almost flat. */
const WALL_POWER = 14;
const RINGS = 64;

function halfWidthAt(y: number): number {
  const corner = Math.min(1, Math.max(0, (Math.abs(y - MIDDLE) - (HALF_HEIGHT - POCKET.RADIUS)) / POCKET.RADIUS));
  return POCKET.HALF_WIDTH - POCKET.RADIUS * (1 - Math.sqrt(1 - corner ** 2));
}

/** How far the pocket stands off the bag at a point on the front. Zero outside it. */
export function pocketLift(x: number, y: number): number {
  const up = Math.abs((y - MIDDLE) / HALF_HEIGHT);
  const across = Math.abs(x) / halfWidthAt(y);
  if (up >= 1 || across >= 1) return 0;
  const wall = ((1 - across ** WALL_POWER) * (1 - up ** WALL_POWER)) ** 0.5;
  return wall * (POCKET.DEPTH + POCKET.BELLY * (1 - across ** 2) * (1 - up ** 2));
}

/** 0 to 1, with most of the steps near both ends, where the pocket turns its corners. */
function eased(i: number): number {
  return (1 - Math.cos((i / RINGS) * Math.PI)) / 2;
}

export function createPocketGeometry(): BufferGeometry {
  return skin(
    Array.from({ length: RINGS + 1 }, (_, r) => {
      const y = POCKET.BOTTOM + eased(r) * HALF_HEIGHT * 2;
      const half = halfWidthAt(y);
      return Array.from({ length: RINGS + 1 }, (__, c) => {
        const x = half * (1 - eased(c) * 2);
        return new Vector3(x, y, frontZ(x, y) + pocketLift(x, y) - 0.004);
      }).reverse();
    }),
  );
}

export function pocketPoint(x: number, y: number): SurfacePoint {
  return frontPoint(x, y, pocketLift);
}

/** How far a point on the front is outside the pocket's edge. Used to shade the crease around it. */
export function distanceFromPocket(x: number, y: number): number {
  const dx = Math.max(0, Math.abs(x) - POCKET.HALF_WIDTH + POCKET.RADIUS);
  const dy = Math.max(0, Math.abs(y - MIDDLE) - HALF_HEIGHT + POCKET.RADIUS);
  return Math.max(0, Math.hypot(dx, dy) - POCKET.RADIUS);
}

/** The rim of the pocket, where the piping is sewn in. */
export function pocketRim(count: number): [number, number, number][] {
  const a = POCKET.HALF_WIDTH * 0.985;
  const b = HALF_HEIGHT * 0.985;
  return Array.from({ length: count + 1 }, (_, i) => {
    const angle = (i / count) * Math.PI * 2;
    const c = Math.cos(angle);
    const s = Math.sin(angle);
    const x = Math.sign(c) * Math.abs(c) ** (1 / 3) * a;
    const y = MIDDLE + Math.sign(s) * Math.abs(s) ** (1 / 3) * b;
    return [x, y, frontZ(x, y) + POCKET.DEPTH * 0.72];
  });
}
