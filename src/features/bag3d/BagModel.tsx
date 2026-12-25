import { RoundedBox } from '@react-three/drei';
import { useFrame, useThree } from '@react-three/fiber';
import { useEffect, useMemo, useRef, useState } from 'react';
import { CatmullRomCurve3, ExtrudeGeometry, Shape, Vector3, type Group } from 'three';
import { BRAND } from '@/constants/colours';
import { logger } from '@/lib/logger';
import { BAG_COLOURS, CITIES, type BagColourId, type CityId, type PatchId } from '@/constants/catalog';
import { BAG, MOTION, TAG } from './constants';
import { createPocketTexture, createTagTexture, createWeaveTexture, preparePocket, prepareTagFace } from './textures';
import { Entrance, Pendulum, type Turntable } from './turntable';

const FABRIC_ROUGHNESS = 0.92;
const WEBBING_ROUGHNESS = 0.75;
const BUMP_SCALE = 0.35;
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

function tube(points: Array<[number, number, number]>): CatmullRomCurve3 {
  return new CatmullRomCurve3(points.map(([x, y, z]) => new Vector3(x, y, z)));
}

const FRONT_Z = BAG.DEPTH / 2;
const MAIN_ZIP = tube([
  [-0.47, 0.62, FRONT_Z - 0.02],
  [-0.25, 0.86, FRONT_Z],
  [0, 0.93, FRONT_Z + 0.005],
  [0.25, 0.86, FRONT_Z],
  [0.47, 0.62, FRONT_Z - 0.02],
]);
const POCKET_FRONT = FRONT_Z + BAG.POCKET_DEPTH;
const POCKET_ZIP = tube([
  [-0.4, BAG.POCKET_Y + BAG.POCKET_HEIGHT / 2 - 0.08, POCKET_FRONT - 0.005],
  [0.4, BAG.POCKET_Y + BAG.POCKET_HEIGHT / 2 - 0.08, POCKET_FRONT - 0.005],
]);
const strapCurve = (side: 1 | -1) =>
  tube([
    [side * 0.42, 1.0, -FRONT_Z + 0.02],
    [side * 0.55, 0.45, -FRONT_Z - 0.2],
    [side * 0.56, -0.3, -FRONT_Z - 0.18],
    [side * 0.5, -0.92, -FRONT_Z + 0.02],
  ]);
const LEFT_STRAP = strapCurve(-1);
const RIGHT_STRAP = strapCurve(1);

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
          <meshStandardMaterial color={strap} roughness={WEBBING_ROUGHNESS} />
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
  const [weave] = useState(createWeaveTexture);
  useEffect(() => () => weave.dispose(), [weave]);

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
  const fabric = { roughness: FABRIC_ROUGHNESS, bumpMap: weave, bumpScale: BUMP_SCALE } as const;

  return (
    <group ref={root} position={[0, animateEntrance ? MOTION.ENTRANCE_DROP : 0, 0]}>
      <RoundedBox args={[BAG.WIDTH, BAG.HEIGHT, BAG.DEPTH]} radius={BAG.RADIUS} smoothness={6}>
        <meshStandardMaterial color={palette.body} {...fabric} />
      </RoundedBox>

      <RoundedBox args={[BAG.WIDTH + 0.02, BAG.BASE_HEIGHT, BAG.DEPTH + 0.02]} radius={0.1} smoothness={4} position={[0, -BAG.HEIGHT / 2 + BAG.BASE_HEIGHT / 2, 0]}>
        <meshStandardMaterial color={palette.strap} roughness={WEBBING_ROUGHNESS} />
      </RoundedBox>

      <RoundedBox
        args={[BAG.POCKET_WIDTH, BAG.POCKET_HEIGHT, BAG.POCKET_DEPTH]}
        radius={0.07}
        smoothness={4}
        position={[0, BAG.POCKET_Y, FRONT_Z + BAG.POCKET_DEPTH / 2 - 0.02]}
      >
        <meshStandardMaterial color={palette.shade} {...fabric} />
      </RoundedBox>
      <mesh position={[0, BAG.POCKET_Y - 0.03, POCKET_FRONT - 0.019]}>
        <planeGeometry args={[BAG.POCKET_WIDTH * 0.92, BAG.POCKET_WIDTH * 0.92]} />
        <meshStandardMaterial map={pocket} transparent roughness={0.8} polygonOffset polygonOffsetFactor={-2} />
      </mesh>

      <mesh>
        <tubeGeometry args={[MAIN_ZIP, 48, 0.02, 6, false]} />
        <meshStandardMaterial color={palette.teeth} roughness={0.6} />
      </mesh>
      <mesh>
        <tubeGeometry args={[POCKET_ZIP, 8, 0.016, 6, false]} />
        <meshStandardMaterial color={palette.teeth} roughness={0.6} />
      </mesh>
      <RoundedBox args={[0.07, 0.17, 0.025]} radius={0.012} position={[0.36, 0.66, FRONT_Z + 0.03]} rotation={[0, 0, 0.5]}>
        <meshStandardMaterial color={palette.metal} metalness={0.7} roughness={0.35} />
      </RoundedBox>

      <mesh position={[0, BAG.HEIGHT / 2 - 0.02, 0]}>
        <torusGeometry args={[0.2, 0.035, 10, 32, Math.PI]} />
        <meshStandardMaterial color={palette.strap} roughness={WEBBING_ROUGHNESS} />
      </mesh>

      {[LEFT_STRAP, RIGHT_STRAP].map((curve, index) => (
        <mesh key={index === 0 ? 'left' : 'right'}>
          <tubeGeometry args={[curve, 40, 0.06, 10, false]} />
          <meshStandardMaterial color={palette.strap} roughness={WEBBING_ROUGHNESS} />
        </mesh>
      ))}

      {[-1, 1].map((side) => (
        <RoundedBox key={side} args={[0.06, 0.12, 0.22]} radius={0.02} position={[side * (BAG.WIDTH / 2 + 0.01), 0.15, 0]}>
          <meshStandardMaterial color={palette.strap} roughness={WEBBING_ROUGHNESS} />
        </RoundedBox>
      ))}

      {showTag && city && <HangingTag city={city} strap={palette.strap} turntable={turntable} pendulum={pendulum} ambient={ambient} />}
    </group>
  );
}
