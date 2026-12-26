import { useFrame, useThree } from '@react-three/fiber';
import { useEffect, useRef, useState } from 'react';
import { ExtrudeGeometry, Path, PlaneGeometry, Shape, ShapeGeometry, TubeGeometry, type BufferGeometry, type CanvasTexture, type Group } from 'three';
import { CHARM_SIZE, CHARM_SPOT, DEBOSS, PANEL, SLOT, SLOTS } from '@/components/brand/jaaliGeometry';
import { BRAND } from '@/constants/colours';
import { JAALI_COLOURS, type CharmId, type JaaliColourId } from '@/constants/jaali';
import { logger } from '@/lib/logger';
import { BagBody } from './BagBody';
import { drapeOnFront, frontZ, halfWidth } from './bodyShape';
import { JAALI, MATERIAL, MOTION } from './constants';
import { curveThrough } from './curve';
import type { Opener } from './opener';
import { createArtTexture, prepareArt, type ArtId } from './textures';
import { Entrance, Pop, type Turntable } from './turntable';
import { useGeometries } from './useGeometries';

const EARS = [-1, 1] as const;
/** Thin copies stacked behind the drawing give the charm its rubber edge. */
const CHARM_LAYERS = [0, 1, 2, 3, 4, 5] as const;

export interface JaaliModelProps {
  colour: JaaliColourId;
  charms: readonly CharmId[];
  turntable: Turntable;
  animateEntrance: boolean;
  ambient: boolean;
  opener?: Opener;
}

function pill(path: Path, x: number, y: number, width: number, height: number): void {
  const r = Math.min(width, height) / 2;
  const dx = width / 2 - r;
  const dy = height / 2 - r;
  path.moveTo(x + dx + r, y - dy);
  path.absarc(x + dx, y + dy, r, 0, Math.PI / 2, false);
  path.absarc(x - dx, y + dy, r, Math.PI / 2, Math.PI, false);
  path.absarc(x - dx, y - dy, r, Math.PI, Math.PI * 1.5, false);
  path.absarc(x + dx, y - dy, r, Math.PI * 1.5, Math.PI * 2, false);
  path.closePath();
}

function createPanel(): BufferGeometry {
  const { TOP, BOTTOM, HALF_TOP, HALF_BOTTOM, RADIUS: r } = PANEL;
  const outline = new Shape();
  outline.moveTo(-HALF_BOTTOM + r, BOTTOM);
  outline.lineTo(HALF_BOTTOM - r, BOTTOM);
  outline.quadraticCurveTo(HALF_BOTTOM, BOTTOM, HALF_BOTTOM, BOTTOM + r);
  outline.lineTo(HALF_TOP, TOP - r);
  outline.quadraticCurveTo(HALF_TOP, TOP, HALF_TOP - r, TOP);
  outline.lineTo(-HALF_TOP + r, TOP);
  outline.quadraticCurveTo(-HALF_TOP, TOP, -HALF_TOP, TOP - r);
  outline.lineTo(-HALF_BOTTOM, BOTTOM + r);
  outline.quadraticCurveTo(-HALF_BOTTOM, BOTTOM, -HALF_BOTTOM + r, BOTTOM);
  // Even points along the edge, so the long sides can bend with the bag.
  const shape = new Shape(outline.getSpacedPoints(JAALI.PANEL_POINTS).slice(0, -1));
  shape.holes.push(
    ...SLOTS.map(({ x, y }) => {
      const hole = new Path();
      pill(hole, x, y, SLOT.WIDTH, SLOT.HEIGHT);
      return hole;
    }),
  );
  return drapeOnFront(new ExtrudeGeometry(shape, { depth: JAALI.PANEL_DEPTH, bevelEnabled: true, bevelThickness: JAALI.BEVEL, bevelSize: JAALI.BEVEL, bevelSegments: 4, curveSegments: 8 }), JAALI.PANEL_LIFT);
}

function createParts() {
  const lining = new PlaneGeometry(1.02, 1.02, 16, 16).translate(0, -0.13, 0);
  const portShape = new Shape();
  pill(portShape, 0, 0.86, 0.5, 0.05);
  const seam = Array.from({ length: 17 }, (_, i) => -0.66 + (i / 16) * 1.32).map((x): [number, number, number] => [x, 0.545 - 0.05 * x * x, frontZ(x, 0.545) + 0.002]);
  return {
    panel: createPanel(),
    lining: drapeOnFront(lining, JAALI.PANEL_LIFT),
    port: drapeOnFront(new ShapeGeometry(portShape, 12), 0.006),
    seam: new TubeGeometry(curveThrough(seam), 60, 0.011, 8, false),
    mark: drapeOnFront(new PlaneGeometry(DEBOSS.size, DEBOSS.size, 8, 8).translate(DEBOSS.x, DEBOSS.y, 0), JAALI.PANEL_FRONT + 0.002),
  };
}

/** A drawing (a charm, or the Gathri) as a texture. Blank until it is ready. */
function useArtTexture(art: ArtId, ink: string, ground: string): CanvasTexture {
  const invalidate = useThree((state) => state.invalidate);
  const [{ texture, element }] = useState(createArtTexture);
  useEffect(() => {
    let isCurrent = true;
    prepareArt(art, ink, ground)
      .then((paint) => {
        if (!isCurrent) return;
        paint(element);
        texture.needsUpdate = true;
        invalidate();
      })
      .catch((error: unknown) => logger.warn('A bag drawing failed to load; the bag shows without it.', error));
    return () => {
      isCurrent = false;
    };
  }, [art, ink, ground, element, texture, invalidate]);
  useEffect(() => () => texture.dispose(), [texture]);
  return texture;
}

function CharmMesh({ id, animate }: { id: CharmId; animate: boolean }) {
  const group = useRef<Group>(null);
  const texture = useArtTexture(id, BRAND.INK, BRAND.PAPER);
  const [pop] = useState(() => new Pop(animate));
  const [startScale] = useState(() => (animate ? 0.001 : 1));
  const { x, y } = CHARM_SPOT[id];
  const z = frontZ(x, y) + JAALI.PANEL_FRONT;
  useFrame((_, delta) => {
    if (!group.current) return;
    const { scale, away } = pop.step(delta);
    group.current.scale.setScalar(scale);
    group.current.position.z = z + away;
  });
  return (
    <group ref={group} position={[x, y, z]} scale={startScale}>
      {CHARM_LAYERS.map((layer) => (
        <mesh key={layer} position={[0, 0, 0.004 + layer * JAALI.CHARM_LAYER_GAP]}>
          <planeGeometry args={[CHARM_SIZE, CHARM_SIZE]} />
          <meshStandardMaterial map={texture} alphaTest={0.5} roughness={0.5} />
        </mesh>
      ))}
    </group>
  );
}

function Bottle() {
  const x = halfWidth(-0.3) + 0.045;
  return (
    <group position={[x, -0.24, 0]}>
      <mesh>
        <cylinderGeometry args={[0.1, 0.1, 0.96, 32]} />
        <meshStandardMaterial color={BRAND.STONE} metalness={0.55} roughness={0.35} />
      </mesh>
      <mesh position={[0, 0.51, 0]}>
        <cylinderGeometry args={[0.062, 0.097, 0.07, 32]} />
        <meshStandardMaterial color={BRAND.STONE} metalness={0.55} roughness={0.35} />
      </mesh>
      <mesh position={[0, 0.6, 0]}>
        <cylinderGeometry args={[0.07, 0.07, 0.12, 32]} />
        <meshStandardMaterial color={BRAND.INK} roughness={0.6} />
      </mesh>
    </group>
  );
}

/** The Jaali 20L: the shared pack, a panel with slots cut through it, two ears, and the charms you pressed in. */
export function JaaliModel({ colour, charms, turntable, animateEntrance, ambient, opener }: JaaliModelProps) {
  const { palette, slot } = JAALI_COLOURS[colour];
  const parts = useGeometries(createParts);
  const mark = useArtTexture('gathri', palette.stitch, palette.shade);
  // Charms that were there from the start stay put; only the ones you add fly in.
  const [initial] = useState(() => new Set(charms));

  const root = useRef<Group>(null);
  const [entrance] = useState(() => new Entrance(animateEntrance));
  useFrame(({ clock }, delta) => {
    const group = root.current;
    if (!group) return;
    group.rotation.y = turntable.step(delta, ambient);
    group.position.y = entrance.step(clock.elapsedTime).offset;
  });

  return (
    <group ref={root} position={[0, animateEntrance ? MOTION.ENTRANCE_DROP : 0, 0]}>
      <BagBody palette={palette} hasBottle opener={opener}>
        <mesh geometry={parts.port}>
          <meshBasicMaterial color={slot} />
        </mesh>
      </BagBody>
      <mesh geometry={parts.lining}>
        <meshBasicMaterial color={slot} />
      </mesh>
      <mesh geometry={parts.panel}>
        <meshStandardMaterial color={palette.shade} {...MATERIAL.MOULDED} />
      </mesh>
      <mesh geometry={parts.mark}>
        <meshStandardMaterial map={mark} transparent opacity={0.75} roughness={0.7} />
      </mesh>
      <mesh geometry={parts.seam}>
        <meshStandardMaterial color={palette.strap} {...MATERIAL.WEBBING} />
      </mesh>
      <Bottle />
      {charms.map((id) => (
        <CharmMesh key={id} id={id} animate={ambient && !initial.has(id)} />
      ))}
      {EARS.map((side) => (
        <mesh key={side} position={[side * 0.37, 1.17, -0.02]} rotation={[0, 0, side * -0.72]} scale={[0.098, 0.21, 0.05]}>
          <sphereGeometry args={[1, 28, 20]} />
          <meshStandardMaterial color={palette.strap} {...MATERIAL.WEBBING} />
        </mesh>
      ))}
    </group>
  );
}
