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
export const JAALI_20L_SLUG = 'jaali-20l';
export const WAITLIST_SECTION_ID = 'waitlist';

export function productPath(slug: string): string {
  return ROUTES.PRODUCT.replace(':slug', encodeURIComponent(slug));
}

export function klubSection(id: (typeof SECTION_IDS)[keyof typeof SECTION_IDS]): string {
  return `${ROUTES.KLUB}#${id}`;
}

/** The Drop 001 waitlist form, on the Jaali's own page. */
export const WAITLIST_PATH = `${productPath(JAALI_20L_SLUG)}#${WAITLIST_SECTION_ID}`;
