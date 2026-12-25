import { RoundedBox } from '@react-three/drei';
import { useMemo } from 'react';
import { DoubleSide } from 'three';
import { BAND_THREADS, CLASP_BLACK } from '../colours';
import { createBandGeometry } from './bandGeometry';
import { snugAt, WRIST } from './handGeometry';
import { BAND } from './stage';
import { useBandTexture } from './useBandTexture';

/** The slider that closes the band sits on the thumb side, away from both logos. */
const CLASP_ANGLE = 1.45;
const SEGMENTS = 120;

const TEXTURE = { WIDTH: BAND.TEXTURE_WIDTH, HEIGHT: BAND.TEXTURE_HEIGHT, THREAD_PX: BAND.THREAD_PX } as const;

/** The Chhutti band: black woven ribbon, the logo in yellow, a black slider. Sits on the hand model's wrist. */
export function Wristband() {
  const geometry = useMemo(() => createBandGeometry(SEGMENTS), []);
  const texture = useBandTexture(TEXTURE);
  const { rx, rz } = snugAt(BAND.Y);
  const out = BAND.GAP + BAND.THICKNESS * 0.6;

  return (
    <group>
      <mesh geometry={geometry}>
        {/* No shine at all: a lit gloss turns black cloth grey. */}
        <meshLambertMaterial attach="material-0" map={texture} emissiveMap={texture} emissive="#FFFFFF" emissiveIntensity={0.4} bumpMap={texture} bumpScale={0.5} />
        <meshLambertMaterial attach="material-1" color={BAND_THREADS.ground} side={DoubleSide} />
      </mesh>
      <RoundedBox
        args={[0.045, BAND.HEIGHT * 1.07, 0.012]}
        radius={0.005}
        smoothness={3}
        position={[WRIST.X + Math.sin(CLASP_ANGLE) * (rx + out), BAND.Y, WRIST.Z + Math.cos(CLASP_ANGLE) * (rz + out)]}
        rotation-y={CLASP_ANGLE}
      >
        <meshStandardMaterial color={CLASP_BLACK} metalness={0.2} roughness={0.35} />
      </RoundedBox>
    </group>
  );
}
