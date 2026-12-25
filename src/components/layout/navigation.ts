import { CORE_22L_SLUG, klubSection, productPath, ROUTES, SECTION_IDS } from '@/constants/routes';
import { shopHref } from '@/features/catalog/filters';


export interface NavLink {
  label: string;
  to: string;
  badge?: string;
}

export const PRIMARY_LINKS: readonly NavLink[] = [
  { label: 'Customise', to: productPath(CORE_22L_SLUG) },
  { label: 'Drops', to: shopHref(ROUTES.SHOP, { category: 'bags' }), badge: 'Live' },
  { label: 'Klub', to: ROUTES.KLUB },
  { label: 'Community builds', to: klubSection(SECTION_IDS.KLUB_BUILDS) },
];

export interface MenuColumn {
  title: string;
  to: string;
  links: readonly NavLink[];
}

export const SHOP_MENU: readonly MenuColumn[] = [
  {
    title: 'Bags',
    to: shopHref(ROUTES.SHOP, { category: 'bags' }),
    links: [
      { label: 'Core 22L', to: productPath(CORE_22L_SLUG), badge: 'Drop 001' },
      { label: 'Commute 18L', to: shopHref(ROUTES.SHOP, { size: '18L' }), badge: 'Soon' },
      { label: 'Drop archive', to: shopHref(ROUTES.SHOP, { category: 'archive' }) },
    ],
  },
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
      { label: 'Drop archive', to: shopHref(ROUTES.SHOP, { category: 'archive' }) },
    ],
  },
  {
    title: 'Klub',
    to: ROUTES.KLUB,
    links: [
      { label: 'Join free', to: klubSection(SECTION_IDS.KLUB_JOIN) },
      { label: 'Vote on Drop 002', to: klubSection(SECTION_IDS.KLUB_VOTE) },
      { label: 'Community builds', to: klubSection(SECTION_IDS.KLUB_BUILDS) },
      { label: 'Meetups', to: klubSection(SECTION_IDS.KLUB_MEETUPS) },
      { label: 'Chapters', to: klubSection(SECTION_IDS.KLUB_CHAPTERS) },
    ],
  },
];
