import { DEFAULT_CHARMS, DEFAULT_JAALI_COLOUR, JAALI_NAME } from '@/constants/jaali';
import { CORE_22L_SLUG, JAALI_20L_SLUG, klubSection, productPath, ROUTES, SECTION_IDS } from '@/constants/routes';
import { shopHref } from '@/features/catalog/filters';
import type { ProductVisual } from '@/features/catalog/schemas';

export interface NavLink {
  label: string;
  to: string;
  badge?: string;
}

export const PRIMARY_LINKS: readonly NavLink[] = [
  { label: JAALI_NAME, to: productPath(JAALI_20L_SLUG), badge: 'Drop 001' },
  { label: 'Customise', to: productPath(CORE_22L_SLUG) },
  { label: 'Klub', to: ROUTES.KLUB },
  { label: 'Community builds', to: klubSection(SECTION_IDS.KLUB_BUILDS) },
];

export interface MenuBag {
  name: string;
  line: string;
  to: string;
  ground: string;
  visual: ProductVisual;
}

/** The bags, pictured, at the front of the shop panel. */
export const MENU_BAGS: readonly MenuBag[] = [
  { name: JAALI_NAME, line: 'Drop 001, waitlist open', to: productPath(JAALI_20L_SLUG), ground: 'bg-sun-tile text-ink', visual: { kind: 'jaali', colour: DEFAULT_JAALI_COLOUR, charms: [...DEFAULT_CHARMS] } },
  { name: 'Core 22L', line: 'Your colour, patch and naam', to: productPath(CORE_22L_SLUG), ground: 'bg-grad-mitti text-paper', visual: { kind: 'bag', colour: 'stone', patch: 'lko', showTag: false } },
  { name: 'Commute 18L', line: 'Vote on its colour', to: klubSection(SECTION_IDS.KLUB_VOTE), ground: 'bg-sand text-ink', visual: { kind: 'bag', colour: 'neel', patch: 'none', showTag: false } },
];

export interface MenuColumn {
  title: string;
  to: string;
  links: readonly NavLink[];
}

export const SHOP_MENU: readonly MenuColumn[] = [
  {
    title: 'Accessories',
    to: shopHref(ROUTES.SHOP, { category: 'acc' }),
    links: [
      { label: 'Tech Pod', to: shopHref(ROUTES.SHOP, { category: 'acc' }) },
      { label: 'Shift Pod', to: shopHref(ROUTES.SHOP, { category: 'acc' }) },
      { label: 'Gathri zipper pulls', to: shopHref(ROUTES.SHOP, { category: 'acc' }) },
    ],
  },
  {
    title: 'Make it yours',
    to: productPath(CORE_22L_SLUG),
    links: [
      { label: 'City patches', to: shopHref(ROUTES.SHOP, { category: 'yours' }) },
      { label: 'Naam patti embroidery', to: productPath(CORE_22L_SLUG) },
      { label: 'Chapter tags', to: shopHref(ROUTES.SHOP, { category: 'tags' }) },
    ],
  },
];

export const FOOTER_COLUMNS: readonly MenuColumn[] = [
  {
    title: 'Shop',
    to: ROUTES.SHOP,
    links: [
      { label: 'Bags', to: shopHref(ROUTES.SHOP, { category: 'bags' }) },
      { label: 'Accessories', to: shopHref(ROUTES.SHOP, { category: 'acc' }) },
      { label: 'Make it yours', to: productPath(CORE_22L_SLUG) },
    ],
  },
  {
    title: 'Klub',
    to: ROUTES.KLUB,
    links: [
      { label: 'Join free', to: klubSection(SECTION_IDS.KLUB_JOIN) },
      { label: 'Vote on Drop 002', to: klubSection(SECTION_IDS.KLUB_VOTE) },
      { label: 'Community builds', to: klubSection(SECTION_IDS.KLUB_BUILDS) },
      { label: 'Chhutti run club', to: ROUTES.CHHUTTI },
      { label: 'Meetups', to: klubSection(SECTION_IDS.KLUB_MEETUPS) },
      { label: 'Chapters', to: klubSection(SECTION_IDS.KLUB_CHAPTERS) },
    ],
  },
];
