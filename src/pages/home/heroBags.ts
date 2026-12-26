import { PRICES, type BagColourId } from '@/constants/catalog';
import { DEFAULT_CHARMS, DEFAULT_JAALI_COLOUR, JAALI_NAME } from '@/constants/jaali';
import { CORE_22L_SLUG, JAALI_20L_SLUG } from '@/constants/routes';
import type { BagModelSpec } from '@/features/bag3d/model';
import { formatInr } from '@/lib/format';

export const HERO_BAG_IDS = ['jaali', 'core'] as const;
export type HeroBagId = (typeof HERO_BAG_IDS)[number];

/** Pale, so it stands out on the morning and on the night. */
export const CORE_COLOUR: BagColourId = 'stone';

interface HeroBag {
  name: string;
  slug: string;
  price: string;
  model: BagModelSpec;
}

/** The two bags you can switch between at the top of the home page. */
export const HERO_BAGS: Record<HeroBagId, HeroBag> = {
  jaali: { name: JAALI_NAME, slug: JAALI_20L_SLUG, price: formatInr(PRICES.JAALI_20L), model: { kind: 'jaali', colour: DEFAULT_JAALI_COLOUR, charms: DEFAULT_CHARMS } },
  core: { name: 'Core 22L', slug: CORE_22L_SLUG, price: formatInr(PRICES.CORE_22L), model: { kind: 'core', colour: CORE_COLOUR, patch: 'none', name: '', showTag: false } },
};
