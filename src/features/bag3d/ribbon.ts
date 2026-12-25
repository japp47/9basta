import { CatmullRomCurve3, Quaternion, Vector3, Matrix4, type BufferGeometry } from 'three';
import { frontZ, onBody, outward, skin } from './bodyShape';

/** A place on the bag: where it is, and which way is out. */
export interface SurfacePoint {
  point: Vector3;
  normal: Vector3;
}

const NO_LIFT = (): number => 0;
const NORMAL_STEP = 0.006;
const COLUMNS = 8;

/** A place on the front, on top of whatever is `lift` thick there. */
export function frontPoint(x: number, y: number, lift: (x: number, y: number) => number = NO_LIFT): SurfacePoint {
  const z = (px: number, py: number) => frontZ(px, py) + lift(px, py);
  const normal = new Vector3((z(x - NORMAL_STEP, y) - z(x + NORMAL_STEP, y)) / (2 * NORMAL_STEP), (z(x, y - NORMAL_STEP) - z(x, y + NORMAL_STEP)) / (2 * NORMAL_STEP), 1).normalize();
  return { point: new Vector3(x, y, z(x, y)), normal };
}

/** A place anywhere round the body. `turn` 0 is the x+ side, 0.25 the front. */
export function bodyPoint(turn: number, y: number, lift = 0): SurfacePoint {
  const angle = turn * Math.PI * 2;
  const normal = outward(angle, y);
  return { point: onBody(angle, y).addScaledVector(normal, lift), normal };
}

/** Even steps along a smooth line through pairs of coordinates (x and y on the front, or turn and y round the body). */
export function smoothPath(pairs: ReadonlyArray<readonly [number, number]>, count: number): [number, number][] {
  const curve = new CatmullRomCurve3(pairs.map(([a, b]) => new Vector3(a, b, 0)), false, 'centripetal');
  return Array.from({ length: count + 1 }, (_, i) => {
    const { x, y } = curve.getPoint(i / count);
    return [x, y];
  });
}

interface Ribbon {
  path: readonly SurfacePoint[];
  width: number;
  /** Distance off the surface along the length (0 to 1). */
  lift?: (along: number) => number;
  /** How much the middle stands higher than the edges. */
  arch?: number;
}

/** Tape sewn onto the bag: a zip, webbing, a seam. Its texture runs across in u, and in v by real length. */
export function createRibbonGeometry({ path, width, lift = () => 0.006, arch = 0 }: Ribbon): BufferGeometry {
  let length = 0;
  const lengths: number[] = [];
  const rows = path.map(({ point, normal }, i) => {
    const before = path[Math.max(0, i - 1)]?.point ?? point;
    const after = path[Math.min(path.length - 1, i + 1)]?.point ?? point;
    if (i > 0) length += point.distanceTo(before);
    lengths.push(length);
    const side = after.clone().sub(before).normalize().cross(normal).normalize();
    const rise = lift(i / (path.length - 1));
    return Array.from({ length: COLUMNS + 1 }, (_, c) => {
      const across = c / COLUMNS - 0.5;
      return point.clone().addScaledVector(side, across * width).addScaledVector(normal, rise + arch * (1 - (2 * across) ** 2));
    });
  });
  const geometry = skin(rows);
  const uv = geometry.getAttribute('uv');
  for (let i = 0; i < uv.count; i += 1) uv.setXY(i, (i % (COLUMNS + 1)) / COLUMNS, lengths[Math.floor(i / (COLUMNS + 1))] ?? 0);
  return geometry;
}

/** Stands a part on the surface: z points out, and y points `along` (up, unless told otherwise). */
export function standOn({ normal }: SurfacePoint, along = new Vector3(0, 1, 0)): Quaternion {
  const up = along.clone().addScaledVector(normal, -along.dot(normal)).normalize();
  return new Quaternion().setFromRotationMatrix(new Matrix4().makeBasis(up.clone().cross(normal), up, normal));
}
