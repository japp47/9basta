import { useFrame, useThree } from '@react-three/fiber';
import { useEffect, useMemo, useRef, useState } from 'react';
import { ExtrudeGeometry, PlaneGeometry, Shape, TubeGeometry, type Group } from 'three';
import { BRAND } from '@/constants/colours';
import { logger } from '@/lib/logger';
import { BAG_COLOURS, CITIES, type BagColourId, type CityId, type PatchId } from '@/constants/catalog';
import { BagBody } from './BagBody';
import { drapeOnFront, frontZ } from './bodyShape';
import { BAG, MATERIAL, MOTION, TAG } from './constants';
import { curveThrough } from './curve';
import { createPocketTexture, createTagTexture, preparePocket, prepareTagFace } from './textures';
import { Entrance, Pendulum, type Turntable } from './turntable';
import { useGeometries } from './useGeometries';

const TAG_BG = BRAND.HALDI;
const TAG_INK = BRAND.INK;

export interface BagModelProps {
  colour: BagColourId;
  patch: PatchId;
  name: string;
  showTag: boolean;
  turntable: Turntable;
  animateEntrance: boolean;
  ambient: boolean;
}

function usePocketTexture(colour: BagColourId, patch: PatchId, name: string) {
  const invalidate = useThree((state) => state.invalidate);
  const [{ texture, element }] = useState(createPocketTexture);
  useEffect(() => {
    let isCurrent = true;
    preparePocket(colour, patch, name)
      .then((paint) => {
        if (!isCurrent) return;
        paint(element);
        texture.needsUpdate = true;
        invalidate();
      })
      .catch((error: unknown) => logger.warn('Pocket texture failed; the pocket stays plain.', error));
    return () => {
      isCurrent = false;
    };
  }, [colour, patch, name, element, texture, invalidate]);
  useEffect(() => () => texture.dispose(), [texture]);
  return texture;
}

function useTagTexture(code: string) {
  const invalidate = useThree((state) => state.invalidate);
  const [{ texture, element }] = useState(createTagTexture);
  useEffect(() => {
    let isCurrent = true;
    prepareTagFace(code, TAG_INK)
      .then((paint) => {
        if (!isCurrent) return;
        paint(element);
        texture.needsUpdate = true;
        invalidate();
      })
      .catch((error: unknown) => logger.warn('Tag texture failed; the tag stays plain.', error));
    return () => {
      isCurrent = false;
    };
  }, [code, element, texture, invalidate]);
  useEffect(() => () => texture.dispose(), [texture]);
  return texture;
}

const POCKET_FRONT = BAG.POCKET_DEPTH + BAG.POCKET_BEVEL;
const POCKET_MIDDLE = (BAG.POCKET_TOP + BAG.POCKET_BOTTOM) / 2;

/** A zip line across the front, `lift` off the fabric. */
function zipAcross(halfLength: number, y: number, lift: number): TubeGeometry {
  const points = Array.from({ length: 13 }, (_, i) => -halfLength + (i / 12) * halfLength * 2).map((x): [number, number, number] => [x, y, frontZ(x, y) + lift]);
  return new TubeGeometry(curveThrough(points), 48, 0.015, 8, false);
}

function createPocket(): ExtrudeGeometry {
  const w = BAG.POCKET_WIDTH / 2;
  const { POCKET_TOP: top, POCKET_BOTTOM: bottom } = BAG;
  const r = 0.15;
  const outline = new Shape();
  outline.moveTo(-w + r, bottom);
  outline.lineTo(w - r, bottom);
  outline.quadraticCurveTo(w, bottom, w, bottom + r);
  outline.lineTo(w, top - r);
  outline.quadraticCurveTo(w, top, w - r, top);
  outline.lineTo(-w + r, top);
  outline.quadraticCurveTo(-w, top, -w, top - r);
  outline.lineTo(-w, bottom + r);
  outline.quadraticCurveTo(-w, bottom, -w + r, bottom);
  // Even points along the edge, so the long sides can bend with the bag.
  const shape = new Shape(outline.getSpacedPoints(120).slice(0, -1));
  return drapeOnFront(new ExtrudeGeometry(shape, { depth: BAG.POCKET_DEPTH, bevelEnabled: true, bevelThickness: BAG.POCKET_BEVEL, bevelSize: BAG.POCKET_BEVEL, bevelSegments: 5 }));
}

function createParts() {
  const face = BAG.POCKET_WIDTH * 0.92;
  return {
    pocket: createPocket(),
    pocketFace: drapeOnFront(new PlaneGeometry(face, face, 20, 20).translate(0, POCKET_MIDDLE - 0.02, 0), POCKET_FRONT + 0.004),
    pocketZip: zipAcross(0.4, BAG.POCKET_TOP - 0.09, POCKET_FRONT + 0.004),
    topZip: zipAcross(0.48, 0.42, 0.004),
  };
}

function useTagGeometry(): ExtrudeGeometry {
  const geometry = useMemo(() => {
    const w = TAG.WIDTH;
    const h = TAG.HEIGHT;
    const shape = new Shape();
    shape.moveTo(-0.28 * w, 0);
    shape.lineTo(0.28 * w, 0);
    shape.lineTo(0.5 * w, -0.16 * h);
    shape.lineTo(0.5 * w, -h);
    shape.lineTo(-0.5 * w, -h);
    shape.lineTo(-0.5 * w, -0.16 * h);
    shape.closePath();
    const extruded = new ExtrudeGeometry(shape, { depth: TAG.DEPTH, bevelEnabled: false });
    extruded.translate(0, 0, -TAG.DEPTH / 2);
    return extruded;
  }, []);
  useEffect(() => () => geometry.dispose(), [geometry]);
  return geometry;
}

interface HangingTagProps {
  city: CityId;
  strap: string;
  turntable: Turntable;
  pendulum: Pendulum;
  ambient: boolean;
}

/** The hanging city tag, swung by its pendulum. */
function HangingTag({ city, strap, turntable, pendulum, ambient }: HangingTagProps) {
  const swing = useRef<Group>(null);
  const geometry = useTagGeometry();
  const face = useTagTexture(CITIES[city].code);

  useFrame(({ clock }, delta) => {
    const group = swing.current;
    if (!group) return;
    const angle = pendulum.step(delta, turntable.yaw, clock.elapsedTime, ambient);
    group.rotation.z = angle;
    group.rotation.x = angle * 0.35;
  });

  return (
    <group position={[...TAG.PIVOT]}>
      <group ref={swing}>
        <mesh position={[0, -TAG.STRING / 2, 0]}>
          <cylinderGeometry args={[0.008, 0.008, TAG.STRING, 6]} />
          <meshStandardMaterial color={strap} {...MATERIAL.WEBBING} />
        </mesh>
        <group position={[0, -TAG.STRING, 0]}>
          <mesh geometry={geometry}>
            <meshStandardMaterial color={TAG_BG} roughness={0.55} />
          </mesh>
          <mesh position={[0, -TAG.HEIGHT / 2, TAG.DEPTH / 2 + 0.001]}>
            <planeGeometry args={[TAG.WIDTH, TAG.HEIGHT]} />
            <meshStandardMaterial map={face} transparent roughness={0.55} />
          </mesh>
        </group>
      </group>
    </group>
  );
}

/** The Core 22L, modelled from primitives so colour, patch, name and tag all change live. */
export function BagModel({ colour, patch, name, showTag, turntable, animateEntrance, ambient }: BagModelProps) {
  const palette = BAG_COLOURS[colour].palette;
  const pocket = usePocketTexture(colour, patch, name);
  const parts = useGeometries(createParts);

  const root = useRef<Group>(null);
  const [entrance] = useState(() => new Entrance(animateEntrance));
  const [pendulum] = useState(() => new Pendulum());

  useFrame(({ clock }, delta) => {
    const group = root.current;
    if (!group) return;
    group.rotation.y = turntable.step(delta, ambient);
    const { offset, landed } = entrance.step(clock.elapsedTime);
    group.position.y = offset;
    if (landed) pendulum.kick(MOTION.TAG_LANDING_KICK);
  });

  const city = patch !== 'none' && patch !== 'plain' ? patch : null;

  return (
    <group ref={root} position={[0, animateEntrance ? MOTION.ENTRANCE_DROP : 0, 0]}>
      <BagBody palette={palette} />
      <mesh geometry={parts.pocket}>
        <meshStandardMaterial color={palette.shade} {...MATERIAL.MOULDED} />
      </mesh>
      <mesh geometry={parts.pocketFace}>
        <meshStandardMaterial map={pocket} transparent roughness={0.8} />
      </mesh>
      {[parts.pocketZip, parts.topZip].map((geometry) => (
        <mesh key={geometry.uuid} geometry={geometry}>
          <meshStandardMaterial color={palette.teeth} roughness={0.5} metalness={0.25} />
        </mesh>
      ))}

      {showTag && city && <HangingTag city={city} strap={palette.strap} turntable={turntable} pendulum={pendulum} ambient={ambient} />}
    </group>
  );
}
