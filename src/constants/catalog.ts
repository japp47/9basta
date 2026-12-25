/**
 * The 9Basta catalogue: colours, city patches, add-ons and prices.
 *
 * Adding a city: add it to CITY_IDS, then to CITIES. TypeScript then points at every
 * other map that needs an entry (the Gathri motif, the patch colours), so nothing is missed.
 * See CONTRIBUTING.md, "Add a city".
 */

export const BAG_COLOUR_IDS = ['ink', 'stone', 'neem', 'terra', 'mustard', 'neel'] as const;
export type BagColourId = (typeof BAG_COLOUR_IDS)[number];

export interface BagPalette {
  body: string;
  shade: string;
  strap: string;
  stitch: string;
  teeth: string;
  metal: string;
}

export interface BagColour {
  id: BagColourId;
  label: string;
  /** Devanagari name, shown next to the label in a few places. */
  dev: string;
  swatch: string;
  /** Stage background in the builder, chosen so the bag reads against it. */
  stage: string;
  isLight: boolean;
  palette: BagPalette;
}

export const BAG_COLOURS: Record<BagColourId, BagColour> = {
  ink: {
    id: 'ink',
    label: 'Ink',
    dev: 'स्याही',
    swatch: '#24201C',
    stage: '#E3A21A',
    isLight: false,
    palette: { body: '#24201C', shade: '#302B26', strap: '#141110', stitch: '#5A534B', teeth: '#4A443D', metal: '#8E8880' },
  },
  stone: {
    id: 'stone',
    label: 'Stone',
    dev: 'पत्थर',
    swatch: '#D5CFC4',
    stage: '#1C1714',
    isLight: true,
    palette: { body: '#D5CFC4', shade: '#C4BDB0', strap: '#8E877B', stitch: '#F4F1EA', teeth: '#8E877B', metal: '#5E5A54' },
  },
  neem: {
    id: 'neem',
    label: 'Neem',
    dev: 'नीम',
    swatch: '#3B5A41',
    stage: '#F1E6CF',
    isLight: false,
    palette: { body: '#3B5A41', shade: '#33503A', strap: '#22362A', stitch: '#7E9A80', teeth: '#22362A', metal: '#C9C3B6' },
  },
  terra: {
    id: 'terra',
    label: 'Mitti',
    dev: 'मिट्टी',
    swatch: '#B4532A',
    stage: '#F7F4EE',
    isLight: false,
    palette: { body: '#B4532A', shade: '#A04823', strap: '#6E2F15', stitch: '#E3A58A', teeth: '#6E2F15', metal: '#F7F4EE' },
  },
  mustard: {
    id: 'mustard',
    label: 'Haldi',
    dev: 'हल्दी',
    swatch: '#E3A21A',
    stage: '#1C1714',
    isLight: true,
    palette: { body: '#E3A21A', shade: '#CF9112', strap: '#8A5E08', stitch: '#F7DC9A', teeth: '#8A5E08', metal: '#1C1714' },
  },
  neel: {
    id: 'neel',
    label: 'Neel',
    dev: 'नील',
    swatch: '#2F3E9E',
    stage: '#F1E6CF',
    isLight: false,
    palette: { body: '#2F3E9E', shade: '#28368C', strap: '#1A2460', stitch: '#8E9AE0', teeth: '#1A2460', metal: '#C9C3B6' },
  },
};

/** Colours offered in the Core 22L builder. */
export const BUILDER_COLOUR_IDS = ['ink', 'stone', 'neem', 'terra'] as const satisfies readonly BagColourId[];

export const CITY_IDS = ['lko', 'jpr', 'knp', 'del', 'bom', 'blr'] as const;
export type CityId = (typeof CITY_IDS)[number];

export interface City {
  id: CityId;
  code: string;
  name: string;
  dev: string;
  /** Patch ground and motif colour. */
  patchBg: string;
  patchFg: string;
  /** Chapter tag colours. */
  tagBg: string;
  tagFg: string;
}

export const CITIES: Record<CityId, City> = {
  lko: { id: 'lko', code: 'LKO', name: 'Lucknow', dev: 'लखनऊ', patchBg: '#F7F4EE', patchFg: '#B4532A', tagBg: '#1C1714', tagFg: '#FFFFFF' },
  jpr: { id: 'jpr', code: 'JPR', name: 'Jaipur', dev: 'जयपुर', patchBg: '#F3E3DC', patchFg: '#C46A5A', tagBg: '#C46A5A', tagFg: '#FFFFFF' },
  knp: { id: 'knp', code: 'KNP', name: 'Kanpur', dev: 'कानपुर', patchBg: '#E3A21A', patchFg: '#1C1714', tagBg: '#E3A21A', tagFg: '#1C1714' },
  del: { id: 'del', code: 'DEL', name: 'Delhi', dev: 'दिल्ली', patchBg: '#1C1714', patchFg: '#F7F4EE', tagBg: '#F7F4EE', tagFg: '#1C1714' },
  bom: { id: 'bom', code: 'BOM', name: 'Mumbai', dev: 'मुंबई', patchBg: '#F7F4EE', patchFg: '#1C1714', tagBg: '#B4532A', tagFg: '#FFFFFF' },
  blr: { id: 'blr', code: 'BLR', name: 'Bengaluru', dev: 'बेंगलुरु', patchBg: '#2F4A35', patchFg: '#F7F4EE', tagBg: '#2F4A35', tagFg: '#FFFFFF' },
};

/** A patch is a city, the plain Gathri patch, or none. */
export const PATCH_IDS = ['none', ...CITY_IDS, 'plain'] as const;
export type PatchId = (typeof PATCH_IDS)[number];

export const PLAIN_PATCH = { label: 'Gathri', patchBg: '#E3A21A', patchFg: '#1C1714' } as const;
export const NO_PATCH = { label: 'No patch', patchBg: '#F7F4EE', patchFg: '#CFC9BE' } as const;

export function isCityId(value: string): value is CityId {
  return (CITY_IDS as readonly string[]).includes(value);
}

export interface PatchLook {
  label: string;
  patchBg: string;
  patchFg: string;
  city: City | null;
}

export function patchLook(patch: PatchId): PatchLook {
  if (patch === 'none') return { ...NO_PATCH, city: null };
  if (patch === 'plain') return { ...PLAIN_PATCH, city: null };
  const city = CITIES[patch];
  return { label: city.name, patchBg: city.patchBg, patchFg: city.patchFg, city };
}

export const ADDON_IDS = ['tech', 'shift'] as const;
export type AddonId = (typeof ADDON_IDS)[number];

export interface Addon {
  id: AddonId;
  label: string;
  description: string;
  price: number;
  swatch: string;
}

export const ADDONS: Record<AddonId, Addon> = {
  tech: { id: 'tech', label: 'Tech Pod', description: 'Chargers, cables, mouse', price: 899, swatch: '#1C1714' },
  shift: { id: 'shift', label: 'Shift Pod', description: 'Gym kit or a change', price: 699, swatch: '#B4532A' },
};

/**
 * Display prices in rupees. The server prices the real order; these only drive the preview.
 */
export const PRICES = {
  JAALI_20L: 2499,
  /** A set of three charms for the Jaali's holes. */
  JAALI_CHARMS: 500,
  CORE_22L: 3499,
  CITY_PATCH: 299,
  NAME_EMBROIDERY: 199,
  FREE_SHIPPING_FROM: 1499,
} as const;

export const NAME_MAX_LENGTH = 14;
export const DROP_SIZE = 300;
export const CHAPTER_THRESHOLD = 50;
export const FOUNDING_MEMBER_LIMIT = 1000;
