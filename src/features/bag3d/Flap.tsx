import { useFrame } from '@react-three/fiber';
import { useRef, useState, type ReactNode } from 'react';
import { TubeGeometry, type Group, type PointLight } from 'three';
import type { BagPalette } from '@/constants/catalog';
import { INSIDE_LIGHT, MATERIAL } from './constants';
import { curveThrough } from './curve';
import { createFlapGeometry, FLAP_ANGLE, flapEdge, HINGE, PULL_RUN } from './mouth';
import type { Opener } from './opener';
import { standOn } from './ribbon';
import { ZipPull } from './trims';
import { useGeometries } from './useGeometries';
import type { useTrimTextures } from './useTrimTextures';

interface FlapProps {
  opener: Opener;
  palette: BagPalette;
  trims: ReturnType<typeof useTrimTextures>;
  /** Whatever is sewn on this part of the bag. It goes down with the flap. */
  children?: ReactNode;
}

const createParts = () => ({ flap: createFlapGeometry(), edge: new TubeGeometry(curveThrough(flapEdge()), 160, 0.011, 8, false) });

/** The top of the front. It hangs forward from its fold once the zip has run. */
export function Flap({ opener, palette, trims, children }: FlapProps) {
  const fold = useRef<Group>(null);
  const light = useRef<PointLight>(null);
  const parts = useGeometries(createParts);
  useFrame(() => {
    if (light.current) light.current.intensity = Math.min(1, opener.flap) * INSIDE_LIGHT.POWER;
    if (fold.current) fold.current.rotation.x = opener.flap * FLAP_ANGLE;
  });
  return (
    <>
      <pointLight ref={light} position={[...INSIDE_LIGHT.AT]} color={INSIDE_LIGHT.COLOUR} intensity={0} distance={INSIDE_LIGHT.REACH} />
      <group ref={fold} position={[0, HINGE.Y, HINGE.Z]}>
        <group position={[0, -HINGE.Y, -HINGE.Z]}>
          <mesh geometry={parts.flap}>
            <meshPhysicalMaterial color={palette.body} {...MATERIAL.FABRIC} sheenColor={palette.stitch} bumpMap={trims.weave} map={trims.heather} side={2} />
          </mesh>
          <mesh geometry={parts.edge}>
            <meshStandardMaterial color={palette.strap} {...MATERIAL.WEBBING} />
          </mesh>
          {children}
        </group>
      </group>
    </>
  );
}

/** The main zip's slider, running along the zip as it opens. */
export function RunningPull({ opener, palette }: { opener: Opener; palette: BagPalette }) {
  const pull = useRef<Group>(null);
  const [stops] = useState(() => PULL_RUN.map((at) => ({ point: at.point, turn: standOn(at) })));
  useFrame(() => {
    const along = opener.zip * (stops.length - 1);
    const from = stops[Math.floor(along)];
    const to = stops[Math.ceil(along)];
    if (!pull.current || !from || !to) return;
    pull.current.position.lerpVectors(from.point, to.point, along % 1);
    pull.current.quaternion.slerpQuaternions(from.turn, to.turn, along % 1);
  });
  return (
    <group ref={pull}>
      <ZipPull palette={palette} />
    </group>
  );
}
