import type { BagColourId } from '@/constants/catalog';
import { DEFAULT_CHARMS, DEFAULT_JAALI_COLOUR } from '@/constants/jaali';
import bare from './images/hang-bare.webp';
import core from './images/hang-core.webp';
import jaali from './images/hang-jaali.webp';
import neel from './images/hang-neel.webp';
import neem from './images/hang-neem.webp';
import terra from './images/hang-terra.webp';
import type { ProductVisual } from './schemas';

export interface BagStill {
  src: string;
  width: number;
  height: number;
}

const HEIGHT = 820;
const JAALI: BagStill = { src: jaali, width: 555, height: HEIGHT };
/** The Jaali with every slot empty, for pressing charms into. It lines up with the full one. */
export const BARE_JAALI: BagStill = { src: bare, width: 555, height: HEIGHT };
/** Pictures of our own 3D bags, straight on. A colour without one is drawn instead. */
const CORE_STILLS: Partial<Record<BagColourId, BagStill>> = {
  stone: { src: core, width: 531, height: HEIGHT },
  neem: { src: neem, width: 531, height: HEIGHT },
  neel: { src: neel, width: 531, height: HEIGHT },
  terra: { src: terra, width: 531, height: HEIGHT },
};

/** The picture of exactly this bag, if there is one. */
export function bagStill(visual: ProductVisual): BagStill | undefined {
  if (visual.kind === 'bag') return visual.patch === 'none' && !visual.showTag ? CORE_STILLS[visual.colour] : undefined;
  if (visual.kind !== 'jaali') return undefined;
  const isUsual = visual.colour === DEFAULT_JAALI_COLOUR && [...visual.charms].sort().join() === [...DEFAULT_CHARMS].sort().join();
  return isUsual ? JAALI : undefined;
}
