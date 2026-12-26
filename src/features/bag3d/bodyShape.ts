import { BufferGeometry, Float32BufferAttribute, Vector3, type CatmullRomCurve3 } from 'three';
import { BAG } from './constants';

/**
 * The backpack's body as a formula: a rounded-square plan, wider at the base than the shoulders, with a domed
 * top and a softer foot. Panels, pockets and trims read the same formula, so they sit on the fabric.
 */
const HALF_HEIGHT = BAG.HEIGHT / 2;
const PLAN_POWER = 4;
const TOP = { RISE: 0.52, INSET_X: 0.36, INSET_Z: 0.2 } as const;
const FOOT = { RISE: 0.2, INSET_X: 0.13, INSET_Z: 0.1 } as const;
const TURN = Math.PI * 2;
const AROUND = 160;

function lerp(from: number, to: number, t: number): number {
  return from + (to - from) * t;
}

/** 0 where a rounded corner begins, 1 where it is flat across. */
function rounding(t: number): number {
  return t <= 0 ? 0 : 1 - Math.sqrt(Math.max(0, 1 - Math.min(t, 1) ** 2));
}

function inset(y: number, axis: 'INSET_X' | 'INSET_Z'): number {
  const top = rounding((y - (HALF_HEIGHT - TOP.RISE)) / TOP.RISE) * TOP[axis];
  const foot = rounding((-HALF_HEIGHT + FOOT.RISE - y) / FOOT.RISE) * FOOT[axis];
  return top + foot;
}

const heightRatio = (y: number): number => (y + HALF_HEIGHT) / BAG.HEIGHT;

export function halfWidth(y: number): number {
  return lerp(BAG.WIDTH / 2 + 0.01, BAG.WIDTH / 2 - 0.06, heightRatio(y)) - inset(y, 'INSET_X');
}

function halfDepth(y: number, isFront: boolean): number {
  const straight = isFront ? lerp(0.44, 0.33, heightRatio(y)) : 0.34;
  return straight - inset(y, 'INSET_Z');
}

/** How far forward the fabric is at a point on the front. */
export function frontZ(x: number, y: number): number {
  const across = Math.min(Math.abs(x / halfWidth(y)), 1);
  return halfDepth(y, true) * (1 - across ** PLAN_POWER) ** (1 / PLAN_POWER);
}

/** A point on the body: `angle` 0 is the bag's left side as you face it (x+), a quarter turn is the front. */
export function onBody(angle: number, y: number): Vector3 {
  const c = Math.cos(angle);
  const s = Math.sin(angle);
  const power = 2 / PLAN_POWER;
  return new Vector3(Math.sign(c) * Math.abs(c) ** power * halfWidth(y), y, Math.sign(s) * Math.abs(s) ** power * halfDepth(y, s > 0));
}

export function outward(angle: number, y: number): Vector3 {
  const step = 0.01;
  const around = onBody(angle + step, y).sub(onBody(angle - step, y));
  const up = onBody(angle, y + step).sub(onBody(angle, y - step));
  return up.cross(around).normalize();
}

/** Joins rows of points into a smooth, textured surface. */
export function skin(rows: Vector3[][]): BufferGeometry {
  const columns = rows[0]?.length ?? 0;
  const positions: number[] = [];
  const uvs: number[] = [];
  const index: number[] = [];
  rows.forEach((row, r) =>
    row.forEach((point, c) => {
      positions.push(point.x, point.y, point.z);
      uvs.push((c / (columns - 1)) * BAG.WIDTH * 3, point.y);
      if (r === 0 || c === 0) return;
      const here = r * columns + c;
      index.push(here - columns - 1, here - columns, here, here - columns - 1, here, here - 1);
    }),
  );
  const geometry = new BufferGeometry();
  geometry.setAttribute('position', new Float32BufferAttribute(positions, 3));
  geometry.setAttribute('uv', new Float32BufferAttribute(uvs, 2));
  geometry.setIndex(index);
  geometry.computeVertexNormals();
  return geometry;
}

function steps(count: number): number[] {
  return Array.from({ length: count + 1 }, (_, i) => i / count);
}

/** The heights of the body's rings: close together where it curves. */
function ringHeights(): number[] {
  const foot = steps(10).map((t) => -HALF_HEIGHT + FOOT.RISE * (1 - Math.cos((t * Math.PI) / 2)));
  const middle = steps(44).map((t) => lerp(-HALF_HEIGHT + FOOT.RISE, HALF_HEIGHT - TOP.RISE, t));
  const dome = steps(18).map((t) => HALF_HEIGHT - TOP.RISE + TOP.RISE * Math.sin((t * Math.PI) / 2));
  return [...foot, ...middle.slice(1), ...dome.slice(1)];
}

/**
 * Angles that cut the bag's outline into equal lengths. Equal angles would bunch up at the corners and leave the flat
 * front with a few wide strips, which stretches the cloth.
 */
function evenAngles(count: number): number[] {
  const fine = 3000;
  const start = -Math.PI / 2;
  const angleAt = (i: number) => start - (i / fine) * TURN;
  const lengths = [0];
  let previous = onBody(angleAt(0), 0);
  for (let i = 1; i <= fine; i += 1) {
    const point = onBody(angleAt(i), 0);
    lengths.push((lengths[i - 1] ?? 0) + point.distanceTo(previous));
    previous = point;
  }
  const total = lengths[fine] ?? 1;
  let at = 0;
  return steps(count).map((t) => {
    while (at < fine && (lengths[at] ?? 0) < t * total) at += 1;
    return angleAt(at);
  });
}

function sinkMouth(geometry: BufferGeometry, colours: number[], angles: number[], mouth: Mouth): void {
  const position = geometry.getAttribute('position');
  for (let i = 0; i < position.count; i += 1) {
    const inside = mouth.depthAt(angles[i % angles.length] ?? 0, position.getY(i));
    if (inside === 0) continue;
    position.setZ(i, position.getZ(i) - inside * mouth.depth);
    for (let channel = 0; channel < 3; channel += 1) colours[i * 3 + channel] = lerp(colours[i * 3 + channel] ?? 1, mouth.light, inside);
  }
  geometry.computeVertexNormals();
}

/** Pushes the cloth in and darkens it where the bag opens. */
interface Mouth {
  /** 0 on the outside of the bag, 1 fully inside. */
  depthAt: (angle: number, y: number) => number;
  depth: number;
  light: number;
}

/** `shade` darkens the cloth where something is sewn over it: 1 is full light. */
export function createBodyGeometry(shade: (point: Vector3) => number = () => 1, mouth?: Mouth): BufferGeometry {
  // Starts at the middle of the back, so the seam in the fabric texture is behind the straps.
  const angles = evenAngles(AROUND);
  const ring = (y: number, scale = 1) => angles.map((angle) => onBody(angle, y).multiply(new Vector3(scale, 1, scale)));
  const heights = ringHeights();
  const floor = heights[0] ?? -HALF_HEIGHT;
  const roof = heights[heights.length - 1] ?? HALF_HEIGHT;
  const geometry = skin([ring(floor, 0), ring(floor, 0.6), ...heights.map((y) => ring(y)), ring(roof, 0.6), ring(roof, 0)]);
  const position = geometry.getAttribute('position');
  const colours: number[] = [];
  for (let i = 0; i < position.count; i += 1) {
    const light = shade(new Vector3().fromBufferAttribute(position, i));
    colours.push(light, light, light);
  }
  if (mouth) sinkMouth(geometry, colours, angles, mouth);
  geometry.setAttribute('color', new Float32BufferAttribute(colours, 3));
  return geometry;
}

interface Wrap {
  /** Start and end angle, in turns. 0 is the x+ side, 0.25 the front. */
  turns: readonly [number, number];
  heights: readonly [number, number];
  /** Distance off the fabric, by position across and up (both 0 to 1). */
  lift: (across: number, up: number) => number;
}

/** A piece that follows the body: the base, a side pocket, a back pad. */
export function createWrapGeometry({ turns, heights, lift }: Wrap): BufferGeometry {
  return skin(
    steps(28).map((up) =>
      steps(64).map((across) => {
        const angle = lerp(turns[1], turns[0], across) * TURN;
        const y = lerp(heights[0], heights[1], up);
        return onBody(angle, y).addScaledVector(outward(angle, y), lift(across, up));
      }),
    ),
  );
}

/** Lays a flat piece, drawn facing +z, over the curved front. */
export function drapeOnFront<T extends BufferGeometry>(geometry: T, lift = 0): T {
  const position = geometry.getAttribute('position');
  const normal = geometry.getAttribute('normal');
  const step = 0.005;
  for (let i = 0; i < position.count; i += 1) {
    const x = position.getX(i);
    const y = position.getY(i);
    position.setZ(i, position.getZ(i) + frontZ(x, y) + lift);
    if (normal.getZ(i) < 0.9) continue;
    const surface = new Vector3((frontZ(x - step, y) - frontZ(x + step, y)) / (2 * step), (frontZ(x, y - step) - frontZ(x, y + step)) / (2 * step), 1).normalize();
    normal.setXYZ(i, surface.x, surface.y, surface.z);
  }
  position.needsUpdate = true;
  normal.needsUpdate = true;
  return geometry;
}

/** Webbing: a flat, soft-edged band along a curve. `across` is the direction of its width. */
export function createBandGeometry(curve: CatmullRomCurve3, width: number, thickness: number, across: Vector3): BufferGeometry {
  return skin(
    steps(48).map((t) => {
      const centre = curve.getPointAt(t);
      const tangent = curve.getTangentAt(t);
      const side = across.clone().addScaledVector(tangent, -across.dot(tangent)).normalize();
      const face = tangent.clone().cross(side);
      return steps(20).map((s) => {
        const c = Math.cos(-s * TURN);
        const n = Math.sin(-s * TURN);
        return centre
          .clone()
          .addScaledVector(side, (Math.sign(c) * Math.sqrt(Math.abs(c)) * width) / 2)
          .addScaledVector(face, (Math.sign(n) * Math.abs(n) ** 0.8 * thickness) / 2);
      });
    }),
  );
}
