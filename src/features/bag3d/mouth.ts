import { Vector3, type BufferGeometry } from 'three';
import { smoothstep } from '@/lib/maths';
import { frontZ, onBody, outward, skin } from './bodyShape';
import { bodyPoint, smoothPath, type SurfacePoint } from './ribbon';

/** Where the main zip starts and ends, in turns round the body. */
export const ZIP_TURNS = [0.115, 0.385] as const;
const [FROM, TO] = ZIP_TURNS;
const MIDDLE = 0.25;
const HALF = 75;

/** The main zip, as turn and height: up one side of the front, over the shoulders and down the other. */
export const ZIP_PATH = smoothPath(
  [[FROM, -0.35], [FROM, 0], [FROM, 0.4], [FROM + 0.01, 0.72], [0.17, 0.94], [MIDDLE, 0.99], [0.33, 0.94], [TO - 0.01, 0.72], [TO, 0.4], [TO, 0], [TO, -0.35]],
  HALF * 2,
);

/** The flap folds down along this height. Below it are the pockets, which stay put. */
export const HINGE = { Y: 0.56, Z: frontZ(0, 0.56) } as const;
export const FLAP_ANGLE = 1.42;
const PERIMETER = 4.3;
/** The opening's edge is hidden under the zip's tape. */
const LIP = 0.07;
const COLUMNS = 48;

const ABOVE_HINGE = ZIP_PATH.slice(0, HALF + 1).filter(([, y]) => y >= HINGE.Y - 0.02);

/** How far round the zip is at a height, on its first side. */
function zipTurnAt(y: number): number {
  const next = ABOVE_HINGE.findIndex(([, height]) => height >= y);
  if (next < 0) return MIDDLE;
  const after = ABOVE_HINGE[next];
  const before = ABOVE_HINGE[Math.max(0, next - 1)];
  if (!after || !before || after === before) return after?.[0] ?? MIDDLE;
  return before[0] + ((after[0] - before[0]) * (y - before[1])) / (after[1] - before[1]);
}

/** The hollow behind the flap: deep in the middle, level with the cloth at the zip. */
export const MOUTH = {
  depth: 0.4,
  light: 0.6,
  depthAt: (angle: number, y: number): number => {
    if (y < HINGE.Y) return 0;
    const turn = (((angle / (Math.PI * 2)) % 1) + 1) % 1;
    const edge = zipTurnAt(y);
    const inside = Math.min(turn - edge, MIDDLE * 2 - edge - turn) * PERIMETER;
    return inside <= 0 ? 0 : smoothstep(Math.min(inside, y - HINGE.Y + 0.02), 0, LIP);
  },
};

/** The piece of the front that the zip lets go of, with clean edges along the zip. */
export function createFlapGeometry(): BufferGeometry {
  const rows = ABOVE_HINGE.map(([edge, y]) =>
    Array.from({ length: COLUMNS + 1 }, (_, c) => {
      const turn = MIDDLE * 2 - edge + (c / COLUMNS) * (edge * 2 - MIDDLE * 2);
      const angle = turn * Math.PI * 2;
      return onBody(angle, y).addScaledVector(outward(angle, y), 0.003);
    }),
  );
  const geometry = skin(rows);
  const position = geometry.getAttribute('position');
  const uv = geometry.getAttribute('uv');
  for (let i = 0; i < uv.count; i += 1) uv.setX(i, position.getX(i) * 1.05);
  return geometry;
}

/** The flap's own half of the zip, along its edge. */
export function flapEdge(): [number, number, number][] {
  const side = ABOVE_HINGE.map(([turn, y]): [number, number] => [turn + 0.004, y - 0.008]);
  return [...side, ...side.slice(0, -1).reverse().map(([turn, y]): [number, number] => [MIDDLE * 2 - turn, y])].map(([turn, y]) => {
    const { x, y: height, z } = onBody(turn * Math.PI * 2, y);
    return [x, height, z];
  });
}

const PARKED_Y = 0.62;
const RUN = ZIP_PATH.filter(([turn, y], i) => y >= (turn < MIDDLE ? PARKED_Y : HINGE.Y) && i > 0);

/** The slider's places along the zip, from parked to fully open. */
export const PULL_RUN: SurfacePoint[] = [bodyPoint(FROM, PARKED_Y, 0.012), ...RUN.map(([turn, y]) => bodyPoint(turn, y, 0.012))];

/** Where things come out, in the bag's own space. */
export const MOUTH_POINT = new Vector3(0, 0.72, 0.12);
