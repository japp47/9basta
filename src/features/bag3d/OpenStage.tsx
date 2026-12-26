import { useFrame } from '@react-three/fiber';
import { useEffect, useMemo, useRef, type ReactNode } from 'react';
import type { Group } from 'three';
import { OPEN_STAGE } from './constants';
import type { Opener } from './opener';
import { AirSound, ZipSound } from './sound';
import type { Turntable } from './turntable';

interface OpenStageProps {
  opener: Opener;
  turntable: Turntable;
  ambient: boolean;
  children: ReactNode;
}

/** Holds the bag while it opens. This is the one place that moves the Opener along; everything else reads it. */
export function OpenStage({ opener, turntable, ambient, children }: OpenStageProps) {
  const bag = useRef<Group>(null);
  const sounds = useMemo(() => ({ zip: new ZipSound(), air: new AirSound() }), []);
  const lastZip = useRef(0);
  useEffect(
    () => () => {
      sounds.zip.stop();
      sounds.air.stop();
    },
    [sounds],
  );

  useFrame((_, delta) => {
    opener.step(delta, ambient);
    turntable.holdOpen(opener.progress > 0);
    sounds.zip.move(Math.abs(opener.zip - lastZip.current) / Math.max(delta, 1e-3), opener.zip);
    sounds.air.open(opener.isQuiet ? 0 : opener.progress);
    lastZip.current = opener.zip;
    const { room } = opener;
    if (!bag.current) return;
    bag.current.scale.setScalar(1 + (OPEN_STAGE.SCALE - 1) * room);
    bag.current.position.y = OPEN_STAGE.DROP * room;
    bag.current.rotation.x = OPEN_STAGE.BOW * room;
  });

  return <group ref={bag}>{children}</group>;
}
