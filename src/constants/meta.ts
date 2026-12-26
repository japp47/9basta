import { CORE_22L_SLUG, JAALI_20L_SLUG, ROUTES, productPath } from './routes.ts';

/**
 * What browser tabs, Google and link previews say about each page.
 *
 * One idea runs through all of it: 9Basta makes backpacks for backbenchers, and every page is a moment from school.
 * Titles read "Page | its moment | 9Basta". Keep them under 60 characters and descriptions under 160,
 * and only promise what the page itself says.
 */
export const SITE_NAME = '9Basta';
export const TITLE_MAX = 60;
export const DESCRIPTION_MAX = 160;

/** The public address, without a slash at the end. Link previews need it to find the share cards. */
export const SITE_URL = 'https://9basta.in';

/** Every share card in public/share is this size. */
export const SHARE_CARD = { width: 1200, height: 630, type: 'image/jpeg' } as const;

export interface PageMeta {
  path: string;
  title: string;
  description: string;
  /** The picture a shared link shows. */
  card: string;
  cardAlt: string;
}

/** "The Klub | We saved you a seat | 9Basta" */
export function pageTitle(...parts: string[]): string {
  return [...parts, SITE_NAME].join(' | ');
}

export const SHOP_MOMENT = 'Pack for tomorrow';

export const PAGE_META = {
  home: {
    path: ROUTES.HOME,
    // The home page leads with the name, because that is what people search for.
    title: `${SITE_NAME} | Backpacks for backbenchers`,
    description: 'The last bench grew up and got jobs. Backpacks for college, work and the train home, designed with the people who carry them. We saved you a seat.',
    card: '/share/home.jpg',
    cardAlt: 'Four 9Basta backpacks side by side on a bench, above the words Backpacks for backbenchers.',
  },
  shop: {
    path: ROUTES.SHOP,
    title: pageTitle('Shop', SHOP_MOMENT),
    description: 'Backpacks, accessories and city tags from 9Basta. Pack the night before, like you always said you would.',
    card: '/share/home.jpg',
    cardAlt: 'Four 9Basta backpacks side by side on a bench, above the words Backpacks for backbenchers.',
  },
  jaali: {
    path: productPath(JAALI_20L_SLUG),
    title: pageTitle('Jaali 20L', 'Show and tell'),
    description: 'A clean 20 litre backpack with slots on the front. Press in a chai, a train or a kite, and swap them when life changes. Fits a 16-inch laptop.',
    card: '/share/jaali.jpg',
    cardAlt: 'The Jaali 20L backpack with train, kite and lotus charms on the front, next to the words Show and tell.',
  },
  core: {
    path: productPath(CORE_22L_SLUG),
    title: pageTitle('Core 22L', 'Your name goes here'),
    description: 'Mummy wrote your name on everything you owned. Your turn. Pick the colour, the city patch and the name on the pocket of your 22 litre backpack.',
    card: '/share/core.jpg',
    cardAlt: 'The Core 22L backpack next to a school name label, with the words Your name goes here.',
  },
  klub: {
    path: ROUTES.KLUB,
    title: pageTitle('The Klub', 'We saved you a seat'),
    description: 'Get a roll number, vote on what we make next, show your build and meet your city. No points, no tiers. Just your people on the last bench.',
    card: '/share/klub.jpg',
    cardAlt: 'Three 9Basta backpacks on a bench with one empty spot, above the words We saved you a seat.',
  },
  chhutti: {
    path: ROUTES.CHHUTTI,
    title: pageTitle('Chhutti Run Club', 'Come out and play'),
    description: 'Your friends stood in the gully and shouted your name. Bring that back: a 3K run, tiffin and old school games in Delhi NCR and Jaipur.',
    card: '/share/chhutti.jpg',
    cardAlt: 'The words Come out and play in yellow on black. Chhutti Run Club, Delhi NCR and Jaipur.',
  },
  contact: {
    path: ROUTES.CONTACT,
    title: pageTitle('Contact', 'With due respect'),
    description: 'A question about a bag, the Klub or the run club? Write to us like it is a school leave application, or find us on Instagram at @9basta.in.',
    card: '/share/home.jpg',
    cardAlt: 'Four 9Basta backpacks side by side on a bench, above the words Backpacks for backbenchers.',
  },
} as const satisfies Record<string, PageMeta>;

export type PageId = keyof typeof PAGE_META;

export const NOT_FOUND_TITLE = pageTitle('Absent', 'Page not found');
