export const ROUTES = {
  HOME: '/',
  SHOP: '/shop',
  PRODUCT: '/bags/:slug',
  KLUB: '/klub',
  CHHUTTI: '/klub/chhutti',
  CONTACT: '/contact',
} as const;

export const SECTION_IDS = {
  KLUB_JOIN: 'join',
  KLUB_VOTE: 'vote',
  KLUB_BUILDS: 'builds',
  KLUB_CHAPTERS: 'chapters',
  KLUB_MEETUPS: 'meetups',
} as const;

/** Where the Sunday starts on the Chhutti page. */
export const SUNDAY_SECTION_ID = 'sunday';
/** Where the band form sits on the Chhutti page. */
export const ROLL_CALL_SECTION_ID = 'roll-call';
/** Who took the photos, at the end of the Chhutti page. */
export const PHOTO_CREDITS_SECTION_ID = 'photo-credits';
export const CHHUTTI_REGISTER_PATH = `${ROUTES.CHHUTTI}#${ROLL_CALL_SECTION_ID}`;
export const CHHUTTI_CREDITS_PATH = `${ROUTES.CHHUTTI}#${PHOTO_CREDITS_SECTION_ID}`;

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
