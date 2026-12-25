export const ROUTES = {
  HOME: '/',
  SHOP: '/shop',
  PRODUCT: '/bags/:slug',
  KLUB: '/klub',
} as const;

export const SECTION_IDS = {
  KLUB_JOIN: 'join',
  KLUB_VOTE: 'vote',
  KLUB_BUILDS: 'builds',
  KLUB_CHAPTERS: 'chapters',
  KLUB_MEETUPS: 'meetups',
} as const;

export const CORE_22L_SLUG = 'core-22l';

export function productPath(slug: string): string {
  return ROUTES.PRODUCT.replace(':slug', encodeURIComponent(slug));
}

export function klubSection(id: (typeof SECTION_IDS)[keyof typeof SECTION_IDS]): string {
  return `${ROUTES.KLUB}#${id}`;
}
