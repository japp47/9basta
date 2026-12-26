import type { ReactNode } from 'react';
import { Vector3 } from 'three';
import type { BagPalette } from '@/constants/catalog';
import { BRAND } from '@/constants/colours';
import { createBandGeometry, createBodyGeometry, createWrapGeometry, onBody } from './bodyShape';
import { MATERIAL } from './constants';
import { curveThrough } from './curve';
import { Flap, RunningPull } from './Flap';
import { MOUTH, ZIP_PATH, ZIP_TURNS } from './mouth';
import type { Opener } from './opener';
import { bodyPoint, createRibbonGeometry } from './ribbon';
import { Webbing, Zip, ZipPull } from './trims';
import { useGeometries } from './useGeometries';
import { useTrimTextures } from './useTrimTextures';

const ACROSS = new Vector3(1, 0, 0);
const DEEP = new Vector3(0, 0, 1);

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

const SIDE_POCKET = { HALF_TURN: 0.115, BOTTOM: -1, TOP: -0.3, OFF: 0.012 } as const;

/** The elastic edge along the top of a side pocket. */
function pocketEdge(centre: number, room: number) {
  const path = Array.from({ length: 41 }, (_, i) => bodyPoint(centre - SIDE_POCKET.HALF_TURN + (i / 40) * SIDE_POCKET.HALF_TURN * 2, SIDE_POCKET.TOP - 0.025));
  return createRibbonGeometry({ path, width: 0.06, lift: (along) => SIDE_POCKET.OFF + bulge(along) * room + 0.004, arch: 0.006 });
}

function createParts(hasBottle: boolean, opens: boolean, shade?: BagBodyProps['shade']) {
  const [, to] = ZIP_TURNS;
  const rightRoom = hasBottle ? 0.16 : 0.05;
  /** A side pocket. Its foot is stitched flat to the bag, and it opens out toward the top. */
  const pocket = (centre: number, room: number) =>
    createWrapGeometry({ turns: [centre - SIDE_POCKET.HALF_TURN, centre + SIDE_POCKET.HALF_TURN], heights: [SIDE_POCKET.BOTTOM, SIDE_POCKET.TOP], lift: (across, up) => SIDE_POCKET.OFF + bulge(across) * room * Math.sin((Math.min(1, up * 1.9) * Math.PI) / 2) });
  return {
    body: createBodyGeometry(shade, opens ? MOUTH : undefined),
    base: createWrapGeometry({ turns: [-0.25, 0.75], heights: [-1.14, -0.9], lift: () => 0.008 }),
    back: createWrapGeometry({ turns: [0.63, 0.87], heights: [-0.8, 0.7], lift: (across, up) => 0.045 * bulge(across) ** 0.4 * bulge(up) ** 0.4 }),
    pocketLeft: pocket(0.5, 0.05),
    pocketRight: pocket(0, rightRoom),
    edgeLeft: pocketEdge(0.5, 0.05),
    edgeRight: pocketEdge(0, rightRoom),
    strapLeft: strap(-1),
    strapRight: strap(1),
    handle: createBandGeometry(curveThrough([[-0.17, 1.12, -0.04], [-0.13, 1.23, -0.04], [0, 1.27, -0.04], [0.13, 1.23, -0.04], [0.17, 1.12, -0.04]]), 0.12, 0.045, DEEP),
    zip: createRibbonGeometry({ path: ZIP_PATH.map(([turn, y]) => bodyPoint(turn, y)), width: 0.088, arch: 0.008 }),
    pull: createBandGeometry(curveThrough([0.6, 0.5, 0.4].map((y): [number, number, number] => {
      const point = onBody(to * Math.PI * 2 + 0.16, y);
      return [point.x * 1.03, y, point.z * 1.05];
    })), 0.05, 0.025, ACROSS),
  };
}

interface BagBodyProps {
  palette: BagPalette;
  /** Makes room in the side pocket. */
  hasBottle?: boolean;
  /** Where the cloth is darker, because something is sewn over it. */
  shade?: (point: Vector3) => number;
  /** Lets the top of the front open. Leave it out for a bag that stays shut. */
  opener?: Opener;
  /** What is sewn on the part that opens. */
  children?: ReactNode;
}

/** Where the main zip's slider rests. */
const PARKED_PULL = bodyPoint(ZIP_TURNS[0], 0.62, 0.012);

/** The parts both bags share: body, base, straps, back pad, side pockets, handle and zip. */
export function BagBody({ palette, hasBottle = false, shade, opener, children }: BagBodyProps) {
  const parts = useGeometries(() => createParts(hasBottle, Boolean(opener), shade));
  const trims = useTrimTextures(palette);
  const cloth = { ...MATERIAL.FABRIC, sheenColor: palette.stitch, bumpMap: trims.weave, map: trims.heather };

  return (
    <>
      <mesh geometry={parts.body}>
        <meshPhysicalMaterial color={palette.body} vertexColors {...cloth} />
      </mesh>
      {[parts.pocketLeft, parts.pocketRight].map((geometry) => (
        <mesh key={geometry.uuid} geometry={geometry}>
          <meshPhysicalMaterial color={palette.shade} {...cloth} side={2} />
        </mesh>
      ))}
      {[parts.base, parts.back, parts.strapLeft, parts.strapRight, parts.handle].map((geometry) => (
        <mesh key={geometry.uuid} geometry={geometry}>
          <meshStandardMaterial color={palette.strap} bumpMap={trims.weave} bumpScale={MATERIAL.FABRIC.bumpScale} {...MATERIAL.WEBBING} />
        </mesh>
      ))}
      <Webbing geometry={parts.edgeLeft} texture={trims.webbing} colour={palette.strap} />
      <Webbing geometry={parts.edgeRight} texture={trims.webbing} colour={palette.strap} />
      <Zip geometry={parts.zip} texture={trims.zip} />
      {opener ? (
        <>
          <RunningPull opener={opener} palette={palette} />
          <Flap opener={opener} palette={palette} trims={trims}>
            {children}
          </Flap>
        </>
      ) : (
        <>
          <ZipPull at={PARKED_PULL} palette={palette} />
          {children}
        </>
      )}
      <mesh geometry={parts.pull}>
        <meshStandardMaterial color={BRAND.HALDI} roughness={0.6} />
      </mesh>
    </>
  );
}
