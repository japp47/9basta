import { JAALI_NAME, JAALI_COLOURS } from '@/constants/jaali';
import { BAG_COLOURS } from '@/constants/catalog';
import { CORE_22L_SLUG, productPath } from '@/constants/routes';
import { BUILD_PARAM } from '@/features/builder/buildParams';
import { jaaliHref } from '@/features/catalog/jaaliLink';
import bagHome from './images/bag-home.webp';
import bagLecture from './images/bag-lecture.webp';
import bagOffice from './images/bag-office.webp';
import bagWeekend from './images/bag-weekend.webp';

export interface Scene {
  id: string;
  title: string;
  line: string;
  /** Scribbled next to the bag. */
  note: string;
  /** A still of our own 3D bag, 900px tall. */
  bag: { src: string; width: number; name: string };
  /** Opens this bag, set up the same way. */
  to: string;
  /** Card colour and text colour, by day and after lights out. The dark row is mustard, black, black, white. */
  look: string;
}

const coreHref = (colour: string, patch: string) => `${productPath(CORE_22L_SLUG)}?${new URLSearchParams({ [BUILD_PARAM.COLOUR]: colour, [BUILD_PARAM.PATCH]: patch }).toString()}`;

/** Four everyday moments, two with each bag. The stills are screenshots of the product pages these links open. */
export const SCENES: readonly Scene[] = [
  {
    id: 'lecture',
    title: '8 am lecture',
    line: 'Laptop, notes, charger and the canteen samosa you will regret.',
    note: 'attendance: present',
    bag: { src: bagLecture, width: 666, name: `${JAALI_NAME}, ${JAALI_COLOURS.midnight.label}` },
    to: jaaliHref({ colour: 'midnight', charms: ['chai', 'rocket', 'auto'] }),
    look: 'bg-haldi-light text-ink dark:bg-lamp dark:text-night dark:[--arrow:var(--color-night)] dark:[--arrow-line:var(--color-lamp)]',
  },
  {
    id: 'office',
    title: 'Office commute',
    line: 'Survives the metro, looks sorted in the 11\u00a0am meeting.',
    note: 'very professional',
    bag: { src: bagOffice, width: 637, name: `Core 22L, ${BAG_COLOURS.stone.label}` },
    to: coreHref('stone', 'del'),
    look: 'bg-neel text-paper dark:bg-night-raised dark:text-chalk-fixed dark:[--arrow:var(--color-lamp)] dark:[--arrow-line:var(--color-night)]',
  },
  {
    id: 'home',
    title: 'The train home',
    line: 'Sleeper class, fourteen hours, and the laddoos on the way back.',
    note: 'mummy approved',
    bag: { src: bagHome, width: 650, name: `${JAALI_NAME}, ${JAALI_COLOURS.sandstone.label}` },
    to: jaaliHref({ colour: 'sandstone', charms: ['train', 'patang', 'kamal'] }),
    look: 'bg-mitti text-paper dark:bg-night-raised dark:text-chalk-fixed dark:[--arrow:var(--color-lamp)] dark:[--arrow-line:var(--color-night)]',
  },
  {
    id: 'weekend',
    title: 'Weekend trek',
    line: 'Chai at six, trek at seven. Same bag, no change of plans.',
    note: 'dust? hides it',
    bag: { src: bagWeekend, width: 646, name: `Core 22L, ${BAG_COLOURS.terra.label}` },
    to: coreHref('terra', 'blr'),
    look: 'bg-forest text-paper dark:bg-chalk-fixed dark:text-night dark:[--arrow:var(--color-night)] dark:[--arrow-line:var(--color-lamp)]',
  },
];
