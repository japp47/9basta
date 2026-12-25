import { BufferAttribute, BufferGeometry } from 'three';

interface RibbonSpec {
  /** Radii of the loop, side to side and front to back. The bottom edge can be wider than the top. */
  top: { rx: number; rz: number };
  bottom: { rx: number; rz: number };
  height: number;
  thickness: number;
  /** Radians. 0 faces the camera, and it runs left to right seen from outside. */
  start: number;
  length: number;
  segments: number;
}

const FACE = { OUTSIDE: 0, INSIDE: 1 } as const;
/** Across the ribbon: a slight belly, and edges that roll in like a real selvedge. */
const PROFILE = [
  { v: 0, out: 0 },
  { v: 0.04, out: 0.8 },
  { v: 0.5, out: 1 },
  { v: 0.96, out: 0.8 },
  { v: 1, out: 0 },
] as const;

/** A strip of woven ribbon bent round a loop. Group 0 is the printed face, group 1 the back of the weave. */
export function createRibbon({ top, bottom, height, thickness, start, length, segments }: RibbonSpec): BufferGeometry {
  const position: number[] = [];
  const uv: number[] = [];
  const index: number[] = [];
  const rows = PROFILE.length;
  const geometry = new BufferGeometry();

  [FACE.OUTSIDE, FACE.INSIDE].forEach((face) => {
    const offset = position.length / 3;
    const firstIndex = index.length;
    for (let s = 0; s <= segments; s++) {
      const u = s / segments;
      const angle = start + u * length;
      for (const { v, out } of PROFILE) {
        const rx = bottom.rx + (top.rx - bottom.rx) * v;
        const rz = bottom.rz + (top.rz - bottom.rz) * v;
        const lift = face === FACE.OUTSIDE ? thickness * out : 0;
        position.push(Math.sin(angle) * (rx + lift), (v - 0.5) * height, Math.cos(angle) * (rz + lift));
        uv.push(u, v);
      }
    }
    for (let s = 0; s < segments; s++) {
      for (let r = 0; r < rows - 1; r++) {
        const a = offset + s * rows + r;
        const b = a + rows;
        if (face === FACE.OUTSIDE) index.push(a, b, b + 1, a, b + 1, a + 1);
        else index.push(a, b + 1, b, a, a + 1, b + 1);
      }
    }
    geometry.addGroup(firstIndex, index.length - firstIndex, face);
  });

  geometry.setAttribute('position', new BufferAttribute(new Float32Array(position), 3));
  geometry.setAttribute('uv', new BufferAttribute(new Float32Array(uv), 2));
  geometry.setIndex(index);
  geometry.computeVertexNormals();
  return geometry;
}
