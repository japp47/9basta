import { BufferAttribute, BufferGeometry, MathUtils } from 'three';

/** Keep in step with scripts/build-hand.mjs, which writes the files. */
const POSITION_SCALE = 12_000;
const HEADER_BYTES = 12;
const VERTEX_BYTES = 10;
const NORMAL_MAX = 127;
const UV_MAX = 65_535;

/** Reads a .bin of hands: one geometry per pose, in the order the build script wrote them. */
export function parseHands(buffer: ArrayBuffer): BufferGeometry[] {
  const view = new DataView(buffer);
  const vertices = view.getUint32(0, true);
  const indices = view.getUint32(4, true);
  const poses = view.getUint32(8, true);
  const indexAt = HEADER_BYTES + vertices * 4;
  const posesAt = indexAt + indices * 2;

  const uv = new BufferAttribute(Float32Array.from(new Uint16Array(buffer, HEADER_BYTES, vertices * 2), (value) => value / UV_MAX), 2);
  const index = new BufferAttribute(new Uint16Array(buffer.slice(indexAt, posesAt)), 1);

  return Array.from({ length: poses }, (_, pose) => {
    const position = new Float32Array(vertices * 3);
    const normal = new Float32Array(vertices * 3);
    for (let v = 0; v < vertices; v++) {
      const at = posesAt + (pose * vertices + v) * VERTEX_BYTES;
      for (let axis = 0; axis < 3; axis++) {
        position[v * 3 + axis] = view.getInt16(at + axis * 2, true) / POSITION_SCALE;
        normal[v * 3 + axis] = view.getInt8(at + 6 + axis) / NORMAL_MAX;
      }
    }
    const geometry = new BufferGeometry();
    geometry.setAttribute('position', new BufferAttribute(position, 3));
    geometry.setAttribute('normal', new BufferAttribute(normal, 3));
    geometry.setAttribute('uv', uv);
    geometry.setIndex(index);
    return geometry;
  });
}

/** One hand that can move between two poses: 0 is the first, 1 is the second. */
export function blendHands(from: BufferGeometry, to: BufferGeometry): BufferGeometry {
  const geometry = from.clone();
  const change = (name: 'position' | 'normal'): BufferAttribute => {
    const start = from.getAttribute(name).array;
    return new BufferAttribute(Float32Array.from(to.getAttribute(name).array, (value, i) => value - (start[i] ?? 0)), 3);
  };
  geometry.morphTargetsRelative = true;
  geometry.morphAttributes.position = [change('position')];
  geometry.morphAttributes.normal = [change('normal')];
  return geometry;
}

/** Where the middle of the wrist is. The arm is not quite centred on the hand. */
export const WRIST = { X: 0.017, Z: 0.004 } as const;
const SNUG = { TOP: -0.1, BOTTOM: -0.4, RX: [0.135, 0.152], RZ: [0.113, 0.138] } as const;

/** Half width and half depth of a band worn snug at this height. Measured on the model. */
export function snugAt(y: number): { rx: number; rz: number } {
  const t = MathUtils.clamp((SNUG.TOP - y) / (SNUG.TOP - SNUG.BOTTOM), 0, 1);
  return { rx: MathUtils.lerp(...SNUG.RX, t), rz: MathUtils.lerp(...SNUG.RZ, t) };
}
