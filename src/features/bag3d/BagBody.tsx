import { useEffect, useState } from 'react';
import { TubeGeometry, Vector3 } from 'three';
import type { BagPalette } from '@/constants/catalog';
import { BRAND } from '@/constants/colours';
import { createBandGeometry, createBodyGeometry, createWrapGeometry, onBody } from './bodyShape';
import { MATERIAL } from './constants';
import { curveThrough } from './curve';
import { createWeaveTexture } from './textures';
import { useGeometries } from './useGeometries';

const ACROSS = new Vector3(1, 0, 0);
const DEEP = new Vector3(0, 0, 1);
const ZIP_TURNS = [0.115, 0.385] as const;

/** Rises to 1 in the middle, so a pocket bulges and its edges meet the bag. */
const bulge = (t: number): number => Math.sin(t * Math.PI) ** 0.7;

function strap(side: 1 | -1) {
  return createBandGeometry(
    curveThrough([
      [side * 0.3, 1.02, -0.12],
      [side * 0.36, 0.86, -0.42],
      [side * 0.44, 0.35, -0.6],
      [side * 0.48, -0.25, -0.58],
      [side * 0.5, -0.92, -0.26],
    ]),
    0.23,
    0.075,
    ACROSS,
  );
}

/** The main zip: up one side of the front, over the shoulders and down the other. */
function zipPath() {
  const [from, to] = ZIP_TURNS;
  const lift = 1.012;
  const at = (turn: number, y: number): [number, number, number] => {
    const point = onBody(turn * Math.PI * 2, y);
    return [point.x * lift, point.y, point.z * lift];
  };
  return curveThrough([at(from, -0.35), at(from, 0), at(from, 0.4), at(from + 0.01, 0.72), at(0.17, 0.94), at(0.25, 0.99), at(0.33, 0.94), at(to - 0.01, 0.72), at(to, 0.4), at(to, 0), at(to, -0.35)]);
}

function createParts(hasBottle: boolean) {
  const [from, to] = ZIP_TURNS;
  /** A side pocket. Its foot is stitched flat to the bag, and it opens out toward the top. */
  const pocket = (centre: number, room: number) =>
    createWrapGeometry({ turns: [centre - 0.115, centre + 0.115], heights: [-1.0, -0.3], lift: (across, up) => 0.012 + bulge(across) * room * Math.sin((Math.min(1, up * 1.9) * Math.PI) / 2) });
  return {
    body: createBodyGeometry(),
    base: createWrapGeometry({ turns: [-0.25, 0.75], heights: [-1.14, -0.9], lift: () => 0.008 }),
    back: createWrapGeometry({ turns: [0.63, 0.87], heights: [-0.8, 0.7], lift: (across, up) => 0.045 * bulge(across) ** 0.4 * bulge(up) ** 0.4 }),
    pocketLeft: pocket(0.5, 0.05),
    pocketRight: pocket(0, hasBottle ? 0.16 : 0.05),
    strapLeft: strap(-1),
    strapRight: strap(1),
    handle: createBandGeometry(curveThrough([[-0.17, 1.12, -0.04], [-0.13, 1.23, -0.04], [0, 1.27, -0.04], [0.13, 1.23, -0.04], [0.17, 1.12, -0.04]]), 0.12, 0.045, DEEP),
    zip: new TubeGeometry(zipPath(), 140, 0.014, 8, false),
    pull: createBandGeometry(curveThrough([from, to].slice(1).flatMap((turn) => [0.3, 0.2, 0.1].map((y): [number, number, number] => {
      const point = onBody(turn * Math.PI * 2, y);
      return [point.x * 1.03, y, point.z * 1.05];
    }))), 0.05, 0.025, ACROSS),
  };
}

/** The parts both bags share: body, base, straps, back pad, side pockets, handle and zip. */
export function BagBody({ palette, hasBottle = false }: { palette: BagPalette; /** Makes room in the side pocket. */ hasBottle?: boolean }) {
  const parts = useGeometries(() => createParts(hasBottle));
  const [weave] = useState(createWeaveTexture);
  useEffect(() => () => weave.dispose(), [weave]);
  const fabric = { ...MATERIAL.FABRIC, bumpMap: weave };

  return (
    <>
      <mesh geometry={parts.body}>
        <meshStandardMaterial color={palette.body} {...fabric} />
      </mesh>
      {[parts.pocketLeft, parts.pocketRight].map((geometry) => (
        <mesh key={geometry.uuid} geometry={geometry}>
          <meshStandardMaterial color={palette.shade} {...fabric} side={2} />
        </mesh>
      ))}
      {[parts.base, parts.back, parts.strapLeft, parts.strapRight, parts.handle].map((geometry) => (
        <mesh key={geometry.uuid} geometry={geometry}>
          <meshStandardMaterial color={palette.strap} {...MATERIAL.WEBBING} />
        </mesh>
      ))}
      <mesh geometry={parts.zip}>
        <meshStandardMaterial color={palette.teeth} roughness={0.5} metalness={0.25} />
      </mesh>
      <mesh geometry={parts.pull}>
        <meshStandardMaterial color={BRAND.HALDI} roughness={0.6} />
      </mesh>
    </>
  );
}
