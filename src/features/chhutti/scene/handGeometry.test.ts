import type { BufferGeometry } from 'three';
import handData from './assets/hand.bin?url&inline';
import { parseHands, snugAt, WRIST } from './handGeometry';
import { BAND, HAND } from './stage';

/** The real file, inlined as a data URL. */
function load(data: string): ArrayBuffer {
  return Uint8Array.from(atob(data.slice(data.indexOf(',') + 1)), (letter) => letter.charCodeAt(0)).buffer;
}
function points(hand: BufferGeometry): [number, number, number][] {
  const at = hand.getAttribute('position');
  return Array.from({ length: at.count }, (_, i) => [at.getX(i), at.getY(i), at.getZ(i)]);
}

describe('The hand model', () => {
  it('holds two poses that reach where the scene expects', () => {
    const hands = parseHands(load(handData));
    expect(hands).toHaveLength(2);
    const heights = points(hands[0] as BufferGeometry).map(([, y]) => y);
    expect(Math.max(...heights)).toBeCloseTo(HAND.TIP, 1);
    expect(Math.min(...heights)).toBeLessThan(HAND.END);
  });

  it('never pokes through the band', () => {
    const [hand] = parseHands(load(handData));
    const under = points(hand as BufferGeometry).filter(([, y]) => Math.abs(y - BAND.Y) < BAND.HEIGHT / 2);
    expect(under.length).toBeGreaterThan(50);
    under.forEach(([x, y, z]) => {
      const { rx, rz } = snugAt(y);
      expect(((x - WRIST.X) / (rx + BAND.GAP)) ** 2 + ((z - WRIST.Z) / (rz + BAND.GAP)) ** 2).toBeLessThan(1);
    });
  });
});
