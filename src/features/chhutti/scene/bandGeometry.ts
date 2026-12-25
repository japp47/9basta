import type { BufferGeometry } from 'three';
import { snugAt, WRIST } from './handGeometry';
import { createRibbon } from './ribbonGeometry';
import { BAND } from './stage';

const FULL_TURN = Math.PI * 2;

/** The wristband's loop, cut to the taper of the wrist so it sits flat on the skin. */
export function createBandGeometry(segments: number): BufferGeometry {
  const fit = (y: number) => {
    const { rx, rz } = snugAt(y);
    return { rx: rx + BAND.GAP, rz: rz + BAND.GAP };
  };
  return createRibbon({
    top: fit(BAND.Y + BAND.HEIGHT / 2),
    bottom: fit(BAND.Y - BAND.HEIGHT / 2),
    height: BAND.HEIGHT,
    thickness: BAND.THICKNESS,
    start: -Math.PI,
    length: FULL_TURN,
    segments,
  }).translate(WRIST.X, BAND.Y, WRIST.Z);
}
