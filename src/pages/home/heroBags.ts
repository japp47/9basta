import { PRICES } from '@/constants/catalog';
import { JAALI_NAME } from '@/constants/jaali';
import { CORE_22L_SLUG, JAALI_20L_SLUG } from '@/constants/routes';
import { formatInr } from '@/lib/format';

export const HERO_BAG_IDS = ['jaali', 'core'] as const;
export type HeroBagId = (typeof HERO_BAG_IDS)[number];

interface HeroBag {
  name: string;
  slug: string;
  line: string;
  price: string;
  stamp: string;
  /** Handwritten prompt over the picker. */
  prompt: string;
}

/** The two bags you can switch between at the top of the home page. */
export const HERO_BAGS: Record<HeroBagId, HeroBag> = {
  jaali: {
    name: JAALI_NAME,
    slug: JAALI_20L_SLUG,
    line: 'The front is full of slots. Press in your chai, your auto, your patang. Same bag, many stories.',
    price: `${formatInr(PRICES.JAALI_20L)}. A set of three charms is ${formatInr(PRICES.JAALI_CHARMS)}.`,
    stamp: 'Drop 001',
    prompt: 'Charm lagao',
  },
  core: {
    name: 'Core 22L',
    slug: CORE_22L_SLUG,
    line: "Pick a colour, add your city's patch and get your naam embroidered. Nobody else has yours.",
    price: `${formatInr(PRICES.CORE_22L)}. Patch and name are extra.`,
    stamp: 'Your naam',
    prompt: 'Rang chuno',
  },
};
