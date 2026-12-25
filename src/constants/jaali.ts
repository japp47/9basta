import type { BagPalette } from './catalog';

/**
 * The Jaali 20L, the Drop 001 hero, as drawn in the 9Basta collection deck: a clean daypack with small ears
 * and a grid of slots on the front. Rubber charms press into the slots.
 */
export const JAALI_NAME = 'Jaali 20L';

export const JAALI_COLOUR_IDS = ['midnight', 'sandstone', 'forest', 'indigo'] as const;
export type JaaliColourId = (typeof JAALI_COLOUR_IDS)[number];

export interface JaaliColour {
  id: JaaliColourId;
  label: string;
  swatch: string;
  /** The dark inside the slots. */
  slot: string;
  /** Ground behind the bag on its product page. */
  stage: string;
  palette: BagPalette;
}

export const JAALI_COLOURS: Record<JaaliColourId, JaaliColour> = {
  midnight: {
    id: 'midnight',
    label: 'Midnight',
    swatch: '#24201C',
    slot: '#080606',
    stage: '#E3A21A',
    palette: { body: '#2A2623', shade: '#37312D', strap: '#141110', stitch: '#6B635A', teeth: '#4A443D', metal: '#A49D93' },
  },
  sandstone: {
    id: 'sandstone',
    label: 'Sandstone',
    swatch: '#D9C3A3',
    slot: '#5A3F28',
    stage: '#B4532A',
    palette: { body: '#D9C3A3', shade: '#E0CDB0', strap: '#7B5A3C', stitch: '#A98C66', teeth: '#7B5A3C', metal: '#5E5A54' },
  },
  forest: {
    id: 'forest',
    label: 'Forest',
    swatch: '#46523D',
    slot: '#171C14',
    stage: '#F1E6CF',
    palette: { body: '#46523D', shade: '#4E5B45', strap: '#252C21', stitch: '#8A9A7C', teeth: '#252C21', metal: '#C9C3B6' },
  },
  indigo: {
    id: 'indigo',
    label: 'Indigo',
    swatch: '#27375C',
    slot: '#0C1222',
    stage: '#F5C651',
    palette: { body: '#27375C', shade: '#2E4069', strap: '#151E35', stitch: '#7C8DB8', teeth: '#151E35', metal: '#C9C3B6' },
  },
};

/** Drop 001 is black. The others are shown so people can say which one they want next. */
export const DEFAULT_JAALI_COLOUR: JaaliColourId = 'midnight';

export const CHARM_IDS = ['chai', 'train', 'patang', 'kamal', 'auto', 'rocket'] as const;
export type CharmId = (typeof CHARM_IDS)[number];

export const CHARM_LABEL: Record<CharmId, string> = {
  chai: 'Chai',
  train: 'Train',
  patang: 'Patang',
  kamal: 'Kamal',
  auto: 'Auto',
  rocket: 'Rocket',
};

/** Charms are sold as a set of three, and three is what the front carries without looking busy. */
export const CHARM_SET_SIZE = 3;
export const DEFAULT_CHARMS: readonly CharmId[] = ['chai', 'patang', 'auto'];

/** Adds or removes a charm. Past three, the one picked first makes room. */
export function toggleCharm(charms: readonly CharmId[], id: CharmId): CharmId[] {
  if (charms.includes(id)) return charms.filter((charm) => charm !== id);
  return [...charms, id].slice(-CHARM_SET_SIZE);
}
