/**
 * Builds the hand on the Chhutti page from the MakeHuman base mesh (CC0: free for commercial use, no credit needed).
 *
 *   node scripts/build-hand.mjs <makehuman-folder>
 *
 * The folder needs, from https://github.com/makehumancommunity/makehuman (makehuman/data):
 *   base.obj, default.mhskel, default_weights.mhw and targets/ (the three "-male-young" macro targets, and hands/).
 *
 * It cuts out the right arm, straightens the elbow, poses the fingers and writes hand.bin: an open hand and a relaxed one.
 * The skin pictures are made by scripts/build-skin.html.
 */
import { readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { Matrix4, Vector3 } from 'three';

const [source] = process.argv.slice(2);
if (!source) throw new Error('Usage: node scripts/build-hand.mjs <makehuman-folder>');
const OUT = join(dirname(fileURLToPath(import.meta.url)), '../src/features/chhutti/scene/assets');

/** Wrist at 0, middle fingertip here. The rest of the page measures hands in these units. */
const TIP = 0.95;
/** The arm is cut here: far enough down that its end never shows. */
const CUT = -2.35;
/** Keep in step with handGeometry.ts. */
const POSITION_SCALE = 12_000;

/**
 * Finger bends in radians: knuckle, middle joint, last joint, then sideways spread. 1 is the thumb, 5 the little finger.
 * Nobody holds all five straight, so even the open hand has a little curl.
 */
const POSES = {
  open: { 1: [0, 0, 0.04], 2: [0.02, 0.07, 0.05, 0.1], 3: [0, 0.06, 0.05, 0], 4: [0.03, 0.1, 0.06, -0.09], 5: [0.05, 0.14, 0.08, -0.2] },
  relaxed: { 1: [0.16, 0.12, 0.14], 2: [0.16, 0.24, 0.14, 0.05], 3: [0.24, 0.32, 0.18], 4: [0.3, 0.38, 0.22, -0.04], 5: [0.34, 0.42, 0.24, -0.1] },
};
/** Rounds of smoothing. One is enough for a close-up. */
const SMOOTHING = 1;

const text = (file) => readFileSync(join(source, file), 'utf8');

// 1. The body, shaped into an average young adult with fuller palms.
const points = [];
const uvs = [];
const body = [];
let group = '';
for (const line of text('base.obj').split('\n')) {
  const [kind, ...rest] = line.trim().split(/\s+/);
  if (kind === 'v') points.push(new Vector3(...rest.map(Number)));
  else if (kind === 'vt') uvs.push(rest.slice(0, 2).map(Number));
  else if (kind === 'g') group = rest[0];
  else if (kind === 'f' && group === 'body') body.push(rest.map((corner) => corner.split('/').map((n) => Number(n) - 1)));
}
function shape(target, weight) {
  for (const line of text(`targets/${target}.target`).split('\n')) {
    const [index, x, y, z] = line.trim().split(/\s+/);
    if (z === undefined || index.startsWith('#')) continue;
    points[Number(index)].add(new Vector3(Number(x), Number(y), Number(z)).multiplyScalar(weight));
  }
}
['african', 'asian', 'caucasian'].forEach((name) => shape(`${name}-male-young`, 1 / 3));
shape('hands/mindfront_hand_fingers_correction', 1);
shape('hands/mindfront_hand_hypothenar', 0.8);
shape('hands/mindfront_hand_thenar_eminence', 1);

// 2. The arm's bones, and which bone moves which point.
const skeleton = JSON.parse(text('default.mhskel'));
const weights = JSON.parse(text('default_weights.mhw')).weights;
const middle = (joint) => skeleton.joints[joint].reduce((sum, i) => sum.add(points[i]), new Vector3()).multiplyScalar(1 / skeleton.joints[joint].length);
const names = Object.keys(skeleton.bones).filter((name) => /^(lowerarm0[12]|upperarm0[12]|wrist|metacarpal\d|finger\d-\d)\.R$/.test(name));
const bones = names.map((name) => ({ name: name.replace('.R', ''), parent: names.indexOf(skeleton.bones[name].parent), head: middle(skeleton.bones[name].head), tail: middle(skeleton.bones[name].tail) }));
const bone = Object.fromEntries(bones.map((b) => [b.name, b]));
const pulls = points.map(() => []);
const total = points.map(() => 0);
for (const [name, list] of Object.entries(weights)) {
  const at = names.indexOf(name);
  for (const [i, weight] of list) {
    total[i] += weight;
    if (at >= 0) pulls[i].push([at, weight]);
  }
}
const isArm = (i) => pulls[i].reduce((sum, [, weight]) => sum + weight, 0) / (total[i] || 1) > 0.5;

// 3. Stand it up: forearm along y, palm facing z, thumb to the right.
const wrist = bone.wrist.head.clone();
const up = bone['finger3-1'].head.clone().sub(wrist).normalize();
const across = bone['finger2-1'].head.clone().sub(bone['finger5-1'].head);
across.addScaledVector(up, -across.dot(up)).normalize();
const frame = new Matrix4().makeBasis(across, up, across.clone().cross(up).normalize()).setPosition(wrist).invert();
frame.premultiply(new Matrix4().makeScale(...Array(3).fill(TIP / bone['finger3-3'].tail.distanceTo(wrist))));
points.forEach((p) => p.applyMatrix4(frame));
bones.forEach((b) => [b.head, b.tail].forEach((p) => p.applyMatrix4(frame)));

// 4. Posing.
const about = (pivot, turn) => new Matrix4().makeTranslation(pivot).multiply(turn).multiply(new Matrix4().makeTranslation(pivot.clone().negate()));
function lineUp(from, to) {
  const axis = from.clone().cross(to);
  const length = axis.length();
  return length < 1e-6 ? new Matrix4() : new Matrix4().makeRotationAxis(axis.divideScalar(length), Math.atan2(length, from.dot(to)));
}
/** Straightens wrist, elbow and shoulder into one raised arm. */
function straighten() {
  const down = new Vector3(0, -1, 0);
  const elbow = bone.lowerarm01.head;
  const lower = about(new Vector3(), lineUp(elbow.clone().normalize(), new Vector3(0.05, -1, 0.02).normalize()));
  const upper = lower.clone().multiply(about(elbow, lineUp(bone.upperarm01.head.clone().sub(elbow).applyMatrix4(new Matrix4().extractRotation(lower)).normalize(), down)));
  return { lower, upper };
}
const arm = straighten();
function pose(bends) {
  const moved = [];
  const solve = (i) => {
    if (moved[i]) return moved[i];
    const b = bones[i];
    if (b.name.startsWith('upperarm')) return (moved[i] = arm.upper);
    if (b.name.startsWith('lowerarm')) return (moved[i] = arm.lower);
    if (b.name === 'wrist' || b.name.startsWith('metacarpal')) return (moved[i] = new Matrix4());
    const [, finger, joint] = b.name.match(/finger(\d)-(\d)/);
    const parent = solve(b.parent);
    const [bend = 0, spread = 0] = [bends[finger][joint - 1], joint === '1' && finger !== '1' ? bends[finger][3] : 0];
    const along = b.tail.clone().sub(b.head).normalize();
    // The thumb folds across the palm; the fingers fold down onto it.
    const axis = finger === '1' ? (joint === '1' ? new Vector3(0.3, -0.86, -0.2) : new Vector3(0.62, -0.1, 0.78)) : along.clone().cross(new Vector3(0, 0, 1));
    const turn = new Matrix4().makeRotationAxis(axis.normalize(), bend);
    if (spread) turn.premultiply(new Matrix4().makeRotationZ(-spread));
    return (moved[i] = parent.clone().multiply(about(b.head, turn)));
  };
  bones.forEach((_, i) => solve(i));
  return points.map((p, i) => {
    if (!pulls[i].length) return p.clone();
    const sum = pulls[i].reduce((s, [, weight]) => s + weight, 0);
    return pulls[i].reduce((out, [at, weight]) => out.addScaledVector(p.clone().applyMatrix4(moved[at]), weight / sum), new Vector3());
  });
}

// 5. Catmull-Clark, so close-ups have round edges. Texture positions are carried along, face by face.
function smooth({ at, faces, map }) {
  const edgeKey = (a, b) => (a < b ? `${a}_${b}` : `${b}_${a}`);
  const mean = (list) => list.reduce((sum, p) => sum.add(p), new Vector3()).multiplyScalar(1 / list.length);
  const faceMiddle = faces.map((face) => mean(face.map((i) => at[i])));
  const edges = new Map();
  const around = new Map();
  const near = (i) => around.get(i) ?? around.set(i, { faces: [], edges: [] }).get(i);
  faces.forEach((face, f) => face.forEach((a, k) => {
    const b = face[(k + 1) % face.length];
    near(a).faces.push(f);
    const key = edgeKey(a, b);
    if (!edges.has(key)) {
      const edge = { a, b, faces: [], middle: at[a].clone().add(at[b]).multiplyScalar(0.5) };
      edges.set(key, edge);
      near(a).edges.push(edge);
      near(b).edges.push(edge);
    }
    edges.get(key).faces.push(f);
  }));
  const next = at.map((p) => p.clone());
  for (const [i, { faces: fs, edges: es }] of around) {
    if (es.some((edge) => edge.faces.length < 2)) continue;
    const n = es.length;
    next[i] = mean(fs.map((f) => faceMiddle[f])).add(mean(es.map((edge) => edge.middle)).multiplyScalar(2)).add(at[i].clone().multiplyScalar(n - 3)).multiplyScalar(1 / n);
  }
  for (const edge of edges.values()) {
    edge.id = next.length;
    next.push(edge.faces.length < 2 ? edge.middle : mean([at[edge.a], at[edge.b], ...edge.faces.map((f) => faceMiddle[f])]));
  }
  const middleId = faceMiddle.map((p) => next.push(p) - 1);
  const halfway = (a, b) => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
  const out = { at: next, faces: [], map: [] };
  faces.forEach((face, f) => {
    const n = face.length;
    const uv = map[f];
    const uvMiddle = uv.reduce((sum, [u, v]) => [sum[0] + u / n, sum[1] + v / n], [0, 0]);
    face.forEach((i, k) => {
      const before = (k + n - 1) % n;
      const after = (k + 1) % n;
      out.faces.push([i, edges.get(edgeKey(i, face[after])).id, middleId[f], edges.get(edgeKey(face[before], i)).id]);
      out.map.push([uv[k], halfway(uv[k], uv[after]), uvMiddle, halfway(uv[before], uv[k])]);
    });
  });
  return out;
}

// 6. Files. Every pose shares one set of triangles and texture positions.
const rest = pose(POSES.open);
const faces = body.filter((face) => face.every(([i]) => isArm(i) && rest[i].y > CUT));

/**
 * The skin picture covers a whole body. The hand and the arm are two small pieces of it, so they are repacked side by
 * side: hand on the left half, arm on the right. scripts/build-skin.html cuts the pictures the same way.
 */
const MARGIN = 0.02;
const usedUv = [...new Set(faces.flat().map(([, t]) => t))].map((t) => uvs[t]);
const pieces = [usedUv.filter(([u]) => u > 0.3), usedUv.filter(([u]) => u <= 0.3)].map((list, i) => ({
  left: i * 0.5,
  box: [0, 1].map((axis) => [Math.min(...list.map((uv) => uv[axis])), Math.max(...list.map((uv) => uv[axis]))]),
}));
function repack([u, v]) {
  const { left, box } = pieces[u > 0.3 ? 0 : 1];
  const share = (value, [from, to]) => MARGIN + ((value - from) / (to - from)) * (1 - 2 * MARGIN);
  return [left + share(u, box[0]) * 0.5, share(v, box[1])];
}

function build(poseNames, smoothing) {
  const meshes = poseNames.map((name) => {
    let mesh = { at: pose(POSES[name]), faces: faces.map((face) => face.map(([i]) => i)), map: faces.map((face) => face.map(([, t]) => repack(uvs[t]))) };
    for (let i = 0; i < smoothing; i++) mesh = smooth(mesh);
    const normals = mesh.at.map(() => new Vector3());
    mesh.faces.forEach((face) => {
      const [a, b, c, d = b] = face.map((i) => mesh.at[i]);
      const normal = c.clone().sub(a).cross(d.clone().sub(b));
      face.forEach((i) => normals[i].add(normal));
    });
    normals.forEach((n) => n.normalize());
    return { ...mesh, normals };
  });
  const ids = new Map();
  const vertices = [];
  const index = [];
  const [first] = meshes;
  first.faces.forEach((face, f) => {
    const corners = face.map((i, k) => {
      const uv = first.map[f][k];
      const key = `${i}/${uv[0].toFixed(5)}/${uv[1].toFixed(5)}`;
      if (!ids.has(key)) ids.set(key, vertices.push({ i, uv }) - 1);
      return ids.get(key);
    });
    index.push(corners[0], corners[1], corners[2]);
    if (corners.length === 4) index.push(corners[0], corners[2], corners[3]);
  });
  if (vertices.length > 65_535) throw new Error('Too many vertices for a 16-bit index');

  const n = vertices.length;
  const buffer = Buffer.alloc(12 + n * 4 + index.length * 2 + poseNames.length * n * 10);
  let o = 0;
  [n, index.length, poseNames.length].forEach((value) => (o = buffer.writeUInt32LE(value, o)));
  vertices.forEach(({ uv }) => uv.forEach((value) => (o = buffer.writeUInt16LE(Math.round(value * 65_535), o))));
  index.forEach((value) => (o = buffer.writeUInt16LE(value, o)));
  meshes.forEach((mesh) => vertices.forEach(({ i }) => {
    mesh.at[i].toArray().forEach((value) => (o = buffer.writeInt16LE(Math.round(value * POSITION_SCALE), o)));
    mesh.normals[i].toArray().forEach((value) => (o = buffer.writeInt8(Math.round(value * 127), o)));
    o = buffer.writeInt8(0, o);
  }));
  return { buffer, triangles: index.length / 3, vertices: n };
}

const poses = Object.keys(POSES);
const { buffer, triangles, vertices } = build(poses, SMOOTHING);
writeFileSync(join(OUT, 'hand.bin'), buffer);
console.log({ poses: poses.length, vertices, triangles, kilobytes: Math.round(buffer.length / 1024) });

// 7. What the band needs to know: how thick the wrist is, and where its middle is.
console.log('PIECES for build-skin.html:', JSON.stringify(pieces.map(({ box }) => box.map((side) => side.map((v) => Number(v.toFixed(5)))))));

const ring = (y) => {
  const slice = faces.flat().map(([i]) => rest[i]).filter((p) => Math.abs(p.y - y) < 0.035);
  const [x0, x1, z0, z1] = [Math.min(...slice.map((p) => p.x)), Math.max(...slice.map((p) => p.x)), Math.min(...slice.map((p) => p.z)), Math.max(...slice.map((p) => p.z))];
  return { y, cx: (x0 + x1) / 2, cz: (z0 + z1) / 2, rx: (x1 - x0) / 2, rz: (z1 - z0) / 2 };
};
console.table([-0.08, -0.14, -0.2, -0.26, -0.32, -0.38, -0.5, -0.8, -1.2, -1.6, -2.2].map(ring).map((r) => Object.fromEntries(Object.entries(r).map(([k, v]) => [k, Number(v.toFixed(3))]))));
