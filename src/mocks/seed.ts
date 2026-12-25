import { DROP_SIZE, FOUNDING_MEMBER_LIMIT, PRICES, CHAPTER_THRESHOLD } from '@/constants/catalog';
import { DEFAULT_CHARMS, DEFAULT_JAALI_COLOUR, JAALI_NAME } from '@/constants/jaali';
import { CORE_22L_SLUG, JAALI_20L_SLUG } from '@/constants/routes';
import type { Product } from '@/features/catalog/schemas';
import type { CommunityBuild } from '@/features/community/schemas';
import type { Drop } from '@/features/drop/schemas';
import type { Chapters, KlubStats, Meetup, Vote } from '@/features/klub/schemas';

export interface MockSeed {
  products: Product[];
  drop: Drop;
  stats: KlubStats;
  vote: Omit<Vote, 'myBallot'>;
  chapters: Chapters;
  meetups: Meetup[];
  builds: CommunityBuild[];
}

const PRODUCTS: Product[] = [
  {
    id: 'jaali-20l-ink',
    slug: JAALI_20L_SLUG,
    category: 'bags',
    name: JAALI_NAME,
    description: 'Slots on the front take charms. A set of three is ₹500.',
    price: PRICES.JAALI_20L,
    status: 'waitlist',
    badge: { label: 'Drop 001', tone: 'ink' },
    ground: 'haldi',
    visual: { kind: 'jaali', colour: DEFAULT_JAALI_COLOUR, charms: [...DEFAULT_CHARMS] },
    size: '20L',
    colour: 'ink',
    cities: [],
  },
  {
    id: 'core-22l',
    slug: CORE_22L_SLUG,
    category: 'bags',
    name: 'Core 22L',
    description: 'No drop date yet. Design one for the Klub to vote on.',
    price: PRICES.CORE_22L,
    status: 'upcoming',
    badge: { label: 'Design yours', tone: 'line' },
    ground: 'chalk',
    visual: { kind: 'bag', colour: 'stone', patch: 'none', showTag: false },
    size: '22L',
    colour: 'stone',
    cities: [],
  },
  {
    id: 'commute-18l',
    slug: null,
    category: 'bags',
    name: 'Commute 18L',
    description: 'Drop 002. The Klub is voting on its colour.',
    price: null,
    priceLabel: 'Soon',
    status: 'upcoming',
    badge: { label: 'Drop 002', tone: 'line' },
    ground: 'chalk',
    visual: { kind: 'bag', colour: 'neel', patch: 'none', showTag: false },
    size: '18L',
    colour: 'neel',
    cities: [],
  },
  {
    id: 'tech-pod',
    slug: null,
    category: 'acc',
    name: 'Tech Pod',
    description: 'Chargers, cables, mouse. Clips inside.',
    price: 899,
    status: 'waitlist',
    badge: null,
    ground: 'sand',
    visual: { kind: 'pod', label: 'Tech Pod', tone: 'ink' },
    size: null,
    colour: 'ink',
    cities: [],
  },
  {
    id: 'shift-pod',
    slug: null,
    category: 'acc',
    name: 'Shift Pod',
    description: 'Gym kit or a change of clothes',
    price: 699,
    status: 'waitlist',
    badge: null,
    ground: 'chalk',
    visual: { kind: 'pod', label: 'Shift Pod', tone: 'mitti' },
    size: null,
    colour: 'terra',
    cities: [],
  },
  {
    id: 'gathri-pulls',
    slug: null,
    category: 'acc',
    name: 'Gathri zipper pulls, pair',
    description: 'Brass or matte black',
    price: 199,
    status: 'waitlist',
    badge: null,
    ground: 'chalk',
    visual: { kind: 'pull' },
    size: null,
    colour: null,
    cities: [],
  },
  {
    id: 'patch-lko',
    slug: null,
    category: 'yours',
    name: 'Lucknow city patch',
    description: 'Velcro back. Swap it any day.',
    price: PRICES.CITY_PATCH,
    status: 'waitlist',
    badge: { label: 'LKO', tone: 'ink' },
    ground: 'haldi',
    visual: { kind: 'patch', city: 'lko' },
    size: null,
    colour: null,
    cities: ['lko'],
  },
  {
    id: 'patch-blr',
    slug: null,
    category: 'yours',
    name: 'Bengaluru city patch',
    description: 'Velcro back. Swap it any day.',
    price: PRICES.CITY_PATCH,
    status: 'waitlist',
    badge: { label: 'BLR', tone: 'ink' },
    ground: 'chalk',
    visual: { kind: 'patch', city: 'blr' },
    size: null,
    colour: null,
    cities: ['blr'],
  },
  {
    id: 'chapter-tags',
    slug: null,
    category: 'tags',
    name: 'Chapter tags',
    description: 'Earned at meetups. Never sold.',
    price: null,
    priceLabel: 'Klub only',
    status: 'klubOnly',
    badge: { label: 'Earn it', tone: 'haldi' },
    ground: 'chalk',
    visual: { kind: 'tags', cities: ['lko', 'jpr', 'knp'] },
    size: null,
    colour: null,
    cities: ['lko', 'jpr', 'knp'],
  },
];

/**
 * What the site starts with: nothing sold, no members, no votes, no builds and no meetups, because that is
 * the truth today. Counts appear on the page by themselves once the API returns real ones.
 * To open the drop, the API returns `stage: 'live'` and the products as `available`.
 */
export const LAUNCH_SEED: MockSeed = {
  products: PRODUCTS,
  drop: { id: 'drop-001', number: '001', stage: 'waitlist', productSlug: JAALI_20L_SLUG, productName: JAALI_NAME, size: DROP_SIZE, sold: 0, klubEarlyHours: 24, nextNumber: 1 },
  stats: { members: 0, chapters: 0, foundingLeft: FOUNDING_MEMBER_LIMIT },
  vote: {
    id: 'drop-002-colour',
    title: 'Drop 002: Commute 18L',
    question: 'Which colour?',
    closesLabel: 'No closing date yet',
    options: [
      { id: 'neel', label: 'Neel', dev: 'नील', colour: 'neel', bar: 'neel', votes: 0 },
      { id: 'kesar', label: 'Kesar', dev: 'केसर', colour: 'terra', bar: 'mitti', votes: 0 },
    ],
  },
  chapters: {
    chapters: (['lko', 'jpr', 'knp', 'del', 'bom', 'blr'] as const).map((city) => ({ city, members: 0, nextMeetup: null })),
    forming: [
      { id: 'hyd', name: 'Hyderabad', dev: 'हैदराबाद', members: 0, target: CHAPTER_THRESHOLD, hasBacked: false },
      { id: 'pnq', name: 'Pune', dev: 'पुणे', members: 0, target: CHAPTER_THRESHOLD, hasBacked: false },
      { id: 'idr', name: 'Indore', dev: 'इंदौर', members: 0, target: CHAPTER_THRESHOLD, hasBacked: false },
    ],
  },
  meetups: [],
  builds: [],
};
