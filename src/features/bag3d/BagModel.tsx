import { useFrame, useThree } from '@react-three/fiber';
import { useEffect, useMemo, useRef, useState } from 'react';
import { ExtrudeGeometry, PlaneGeometry, Shape, TubeGeometry, type BufferGeometry, type Group, type Vector3 } from 'three';
import { BRAND } from '@/constants/colours';
import { logger } from '@/lib/logger';
import { BAG_COLOURS, CITIES, type BagColourId, type CityId, type PatchId } from '@/constants/catalog';
import { BagBody } from './BagBody';
import { drapeOnFront } from './bodyShape';
import { CORE, MATERIAL, MOTION, TAG } from './constants';
import { curveThrough } from './curve';
import { FLAP_ANGLE } from './mouth';
import type { Opener } from './opener';
import { createPocketGeometry, distanceFromPocket, POCKET, pocketLift, pocketPoint, pocketRim } from './pocketShape';
import { bodyPoint, createRibbonGeometry, frontPoint, smoothPath, standOn } from './ribbon';
import { createLabelTexture, createPocketTexture, createTagTexture, prepareLabel, preparePocket, prepareTagFace } from './textures';
import { Buckle, Stitches, Webbing, Zip, ZipPull } from './trims';
import { Entrance, Pendulum, type Turntable } from './turntable';
import { useGeometries } from './useGeometries';
import { useTrimTextures } from './useTrimTextures';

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
  opener?: Opener;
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

/** The woven label's drawing. The same on every bag. */
function useLabelTexture() {
  const invalidate = useThree((state) => state.invalidate);
  const [{ texture, element }] = useState(() => createLabelTexture(CORE.LABEL.HEIGHT / CORE.LABEL.WIDTH));
  useEffect(() => {
    let isCurrent = true;
    prepareLabel()
      .then((paint) => {
        if (!isCurrent) return;
        paint(element);
        texture.needsUpdate = true;
        invalidate();
      })
      .catch((error: unknown) => logger.warn('Label texture failed; the label stays plain.', error));
    return () => {
      isCurrent = false;
    };
  }, [element, texture, invalidate]);
  useEffect(() => () => texture.dispose(), [texture]);
  return texture;
}

const POCKET_FACE = 0.966;
const POCKET_MIDDLE = (POCKET.TOP + POCKET.BOTTOM) / 2;
const ON_ZIP = 0.012;
const BELT_TURNS = [-0.05, 0.55] as const;
const BUCKLE_TURNS = [0.07, 0.43] as const;

const topZipY = (x: number): number => CORE.TOP_ZIP_Y - 0.14 * x * x;

/** The belt lies flat at its tacks and at the sides, and lifts into loops between them. */
function beltLift(x: number): number {
  const [first, second] = CORE.BELT_TACKS;
  const gap = second - first;
  if (Math.abs(x) >= Math.abs(first)) return 0.018;
  return 0.018 + CORE.BELT_LOOP * Math.abs(Math.sin(((x - first) / gap) * Math.PI));
}

function createBelt(): BufferGeometry {
  const [from, to] = BELT_TURNS;
  const path = Array.from({ length: 161 }, (_, i) => bodyPoint(from + (i / 160) * (to - from), CORE.BELT_Y));
  return createRibbonGeometry({ path, width: CORE.BELT_WIDTH, arch: 0.004, lift: (along) => {
    const point = path[Math.round(along * 160)]?.point;
    return point && point.z > 0 ? beltLift(point.x) : 0.018;
  } });
}

/** Cloth is darker in the crease round the pocket and under the belt. */
function coreShade({ x, y, z }: Vector3): number {
  if (z <= 0) return 1;
  const crease = 0.55 * Math.exp(-distanceFromPocket(x, y) / 0.05);
  const belt = 0.3 * Math.exp(-(((y - CORE.BELT_Y + 0.05) / 0.07) ** 2));
  return 1 - Math.min(0.6, crease + belt);
}

function createParts() {
  const { WIDTH, HEIGHT, Y } = CORE.LABEL;
  const drape = (geometry: PlaneGeometry) => {
    const position = geometry.getAttribute('position');
    for (let i = 0; i < position.count; i += 1) position.setZ(i, pocketLift(position.getX(i), position.getY(i)));
    return drapeOnFront(geometry, 0.002);
  };
  const across = Array.from({ length: 41 }, (_, i) => -0.5 + i / 40);
  const pocketZip = smoothPath([[-0.45, -0.36], [-0.45, -0.22], [-0.41, -0.12], [-0.31, -0.075], [0, -0.068], [0.31, -0.075], [0.41, -0.12], [0.45, -0.22], [0.45, -0.36]], 90);
  return {
    pocket: createPocketGeometry(),
    pocketFace: drape(new PlaneGeometry(POCKET_FACE, POCKET_FACE, 40, 40).translate(0, POCKET_MIDDLE - 0.02, 0)),
    piping: new TubeGeometry(curveThrough(pocketRim(120)), 200, 0.013, 8, false),
    pocketZip: createRibbonGeometry({ path: pocketZip.map(([x, y]) => pocketPoint(x, y)), width: 0.076, arch: 0.007 }),
    topZip: createRibbonGeometry({ path: across.map((x) => frontPoint(x, topZipY(x))), width: 0.08, arch: 0.007 }),
    belt: createBelt(),
    seam: createRibbonGeometry({ path: Array.from({ length: 121 }, (_, i) => bodyPoint(-0.25 + i / 120, CORE.SEAM_Y)), width: 0.05, lift: () => 0.012 }),
    label: drapeOnFront(new PlaneGeometry(WIDTH, HEIGHT, 12, 6).translate(0, Y, 0), 0.006),
  };
}

const TOP_PULL = frontPoint(-0.36, topZipY(0.36), () => ON_ZIP);
const POCKET_PULL = frontPoint(0.3, -0.077, (x, y) => pocketLift(x, y) + ON_ZIP);
/** The tab and ring the city tag hangs from. */
const TAG_TAB = frontPoint(TAG.PIVOT[0], TAG.PIVOT[1] + 0.035, () => 0.008);
const BUCKLES = BUCKLE_TURNS.map((turn) => bodyPoint(turn, CORE.BELT_Y, 0.014));
const TACKS = CORE.BELT_TACKS.map((x) => frontPoint(x, CORE.BELT_Y, () => 0.024));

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
  metal: string;
  turntable: Turntable;
  pendulum: Pendulum;
  ambient: boolean;
  opener?: Opener;
}

/** The hanging city tag, swung by its pendulum. */
function HangingTag({ city, strap, metal, turntable, pendulum, ambient, opener }: HangingTagProps) {
  const swing = useRef<Group>(null);
  const geometry = useTagGeometry();
  const face = useTagTexture(CITIES[city].code);

  useFrame(({ clock }, delta) => {
    const group = swing.current;
    if (!group) return;
    const angle = pendulum.step(delta, turntable.yaw, clock.elapsedTime, ambient);
    group.rotation.z = angle;
    // It keeps hanging straight down when the flap it is sewn to folds forward.
    group.rotation.x = angle * 0.35 - (opener?.flap ?? 0) * FLAP_ANGLE;
  });

  return (
    <>
    <mesh position={TAG_TAB.point} quaternion={standOn(TAG_TAB)}>
      <boxGeometry args={[0.05, 0.085, 0.014]} />
      <meshStandardMaterial color={strap} {...MATERIAL.WEBBING} />
    </mesh>
    <mesh position={[TAG.PIVOT[0], TAG.PIVOT[1] - 0.012, (TAG_TAB.point.z + TAG.PIVOT[2]) / 2]} rotation={[0, Math.PI / 2, 0]} scale={[1.7, 1, 1]}>
      <torusGeometry args={[0.028, 0.007, 8, 24]} />
      <meshStandardMaterial color={metal} metalness={0.85} roughness={0.32} />
    </mesh>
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
    </>
  );
}

/** The Core 22L, modelled from primitives so colour, patch, name and tag all change live. */
export function BagModel({ colour, patch, name, showTag, turntable, animateEntrance, ambient, opener }: BagModelProps) {
  const palette = BAG_COLOURS[colour].palette;
  const pocket = usePocketTexture(colour, patch, name);
  const parts = useGeometries(createParts);
  const trims = useTrimTextures(palette);
  const label = useLabelTexture();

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
      <BagBody palette={palette} shade={coreShade} opener={opener}>
        <mesh geometry={parts.label}>
          <meshStandardMaterial map={label} roughness={0.75} />
        </mesh>
        {showTag && city && <HangingTag city={city} strap={palette.strap} metal={palette.metal} turntable={turntable} pendulum={pendulum} ambient={ambient} opener={opener} />}
      </BagBody>
      <mesh geometry={parts.pocket}>
        <meshPhysicalMaterial color={palette.shade} {...MATERIAL.FABRIC} sheenColor={palette.stitch} map={trims.heather} bumpMap={trims.weave} />
      </mesh>
      <mesh geometry={parts.pocketFace}>
        <meshStandardMaterial map={pocket} transparent roughness={0.8} polygonOffset polygonOffsetFactor={-1} />
      </mesh>
      <mesh geometry={parts.piping}>
        <meshStandardMaterial color={palette.strap} {...MATERIAL.WEBBING} />
      </mesh>
      <Stitches geometry={parts.seam} texture={trims.stitch} />
      <Zip geometry={parts.pocketZip} texture={trims.zip} />
      <Zip geometry={parts.topZip} texture={trims.zip} />
      <ZipPull at={TOP_PULL} palette={palette} />
      <ZipPull at={POCKET_PULL} palette={palette} />
      <Webbing geometry={parts.belt} texture={trims.webbing} colour={palette.strap} />
      {TACKS.map((at) => (
        <mesh key={at.point.x} position={at.point} quaternion={standOn(at)}>
          <boxGeometry args={[0.013, CORE.BELT_WIDTH * 0.8, 0.01]} />
          <meshStandardMaterial color={BRAND.HALDI} roughness={0.7} />
        </mesh>
      ))}
      {BUCKLES.map((at) => (
        <Buckle key={at.point.x} at={at} palette={palette} />
      ))}
    </group>
  );
}
