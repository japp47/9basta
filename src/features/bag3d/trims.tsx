import type { BufferGeometry, CanvasTexture } from 'three';
import type { BagPalette } from '@/constants/catalog';
import { BRAND } from '@/constants/colours';
import { MATERIAL } from './constants';
import { standOn, type SurfacePoint } from './ribbon';

/** Zip tape with its teeth. */
export function Zip({ geometry, texture }: { geometry: BufferGeometry; texture: CanvasTexture }) {
  return (
    <mesh geometry={geometry}>
      <meshStandardMaterial map={texture} bumpMap={texture} bumpScale={1.2} roughness={0.55} metalness={0.15} side={2} />
    </mesh>
  );
}

/** Ribbed webbing. */
export function Webbing({ geometry, texture, colour }: { geometry: BufferGeometry; texture: CanvasTexture; colour: string }) {
  return (
    <mesh geometry={geometry}>
      <meshStandardMaterial color={colour} bumpMap={texture} bumpScale={1} {...MATERIAL.WEBBING} side={2} />
    </mesh>
  );
}

/** A run of stitches: see-through between the threads. */
export function Stitches({ geometry, texture }: { geometry: BufferGeometry; texture: CanvasTexture }) {
  return (
    <mesh geometry={geometry}>
      <meshStandardMaterial map={texture} transparent roughness={0.8} side={2} polygonOffset polygonOffsetFactor={-2} />
    </mesh>
  );
}

/** A metal zip slider with a haldi cord to pull it by. Without `at` it goes where its parent is. */
export function ZipPull({ at, palette }: { at?: SurfacePoint; palette: BagPalette }) {
  return (
    <group {...(at && { position: at.point, quaternion: standOn(at) })}>
      <mesh position={[0, 0, 0.022]}>
        <boxGeometry args={[0.052, 0.074, 0.026]} />
        <meshStandardMaterial color={palette.metal} metalness={0.85} roughness={0.32} />
      </mesh>
      <mesh position={[0, -0.05, 0.036]}>
        <torusGeometry args={[0.02, 0.006, 8, 20]} />
        <meshStandardMaterial color={palette.metal} metalness={0.85} roughness={0.32} />
      </mesh>
      <mesh position={[0, -0.135, 0.032]}>
        <capsuleGeometry args={[0.019, 0.12, 6, 12]} />
        <meshStandardMaterial color={BRAND.HALDI} roughness={0.55} />
      </mesh>
    </group>
  );
}

/** A side-release buckle, lying along its strap. */
export function Buckle({ at, palette }: { at: SurfacePoint; palette: BagPalette }) {
  return (
    <group position={at.point} quaternion={standOn(at)}>
      <mesh position={[0, 0, 0.026]}>
        <boxGeometry args={[0.15, 0.118, 0.034]} />
        <meshStandardMaterial color={palette.strap} roughness={0.38} metalness={0.1} />
      </mesh>
      <mesh position={[0, 0, 0.044]}>
        <boxGeometry args={[0.058, 0.076, 0.012]} />
        <meshStandardMaterial color={palette.teeth} roughness={0.32} metalness={0.15} />
      </mesh>
    </group>
  );
}
