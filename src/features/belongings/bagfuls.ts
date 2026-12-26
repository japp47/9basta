import type { Packed } from './drift';
import type { PlaceId } from './places';

export interface Bagful {
  id: string;
  /** Set huge behind the bag. */
  title: string;
  /** Names what is in there. */
  line: string;
  place: PlaceId;
  things: readonly Packed[];
}

/** Six kinds of day, and what they put in a bag. Holding the bag open again brings the next one. */
export const BAGFULS: readonly [Bagful, ...Bagful[]] = [
  {
    id: 'college',
    title: '8 am lecture',
    line: 'Laptop, notes, calculator and the canteen samosa you will regret.',
    place: 'classroom',
    things: [
      { id: 'laptop', size: 0.4, wide: [-0.27, 0], tall: [-0.27, -0.09], turn: -7, depth: 0.7 },
      { id: 'notebook', size: 0.27, wide: [0.24, 0.02], tall: [0.32, -0.07], turn: 9, depth: 0.4 },
      { id: 'calculator', size: 0.29, wide: [0.35, 0.22], tall: [0.31, 0.13], turn: 16, depth: 0.9 },
      { id: 'samosa', size: 0.19, wide: [-0.2, 0.33], tall: [-0.32, 0.14], turn: 8, depth: 1 },
    ],
  },
  {
    id: 'office',
    title: 'Office commute',
    line: 'Headphones, coffee, tiffin, power bank. Sorted by the 11\u00a0am.',
    place: 'metro',
    things: [
      { id: 'headphones', size: 0.36, wide: [-0.26, -0.01], tall: [-0.3, -0.07], turn: -8, depth: 0.6 },
      { id: 'tiffin', size: 0.4, wide: [0.22, 0.05], tall: [0.35, -0.06], turn: 11, depth: 0.7 },
      { id: 'coffee', size: 0.29, wide: [-0.3, 0.31], tall: [-0.32, 0.13], turn: 9, depth: 1 },
      { id: 'powerbank', size: 0.21, wide: [0.36, 0.23], tall: [0.31, 0.14], turn: -14, depth: 0.9 },
    ],
  },
  {
    id: 'gym',
    title: '7 pm gym',
    line: 'Gloves, shoes, towel, shaker. No second bag for the gym.',
    place: 'gym',
    things: [
      { id: 'gloves', size: 0.4, wide: [-0.27, 0.02], tall: [-0.3, -0.07], turn: -8, depth: 0.8 },
      { id: 'towel', size: 0.31, wide: [0.23, 0.02], tall: [0.34, -0.06], turn: 8, depth: 0.5 },
      { id: 'shaker', size: 0.33, wide: [0.36, 0.2], tall: [0.33, 0.13], turn: 14, depth: 0.9 },
      { id: 'shoes', size: 0.27, wide: [-0.21, 0.33], tall: [-0.3, 0.13], turn: 5, depth: 1 },
    ],
  },
  {
    id: 'everyday',
    title: 'Just a Tuesday',
    line: 'Wallet, keys, cap, shades. The things you check for twice.',
    place: 'street',
    things: [
      { id: 'cap', size: 0.34, wide: [-0.26, -0.01], tall: [-0.3, -0.07], turn: -9, depth: 0.7 },
      { id: 'wallet', size: 0.28, wide: [0.24, 0.02], tall: [0.32, -0.07], turn: 10, depth: 0.5 },
      { id: 'keys', size: 0.21, wide: [0.35, 0.26], tall: [0.31, 0.13], turn: 18, depth: 1 },
      { id: 'glasses', size: 0.25, wide: [-0.24, 0.31], tall: [-0.28, 0.14], turn: -6, depth: 0.9 },
    ],
  },
  {
    id: 'home',
    title: 'The train home',
    line: 'Sleeper class, fourteen hours, and the laddoos on the way back.',
    place: 'train',
    things: [
      { id: 'laddoos', size: 0.34, wide: [-0.25, 0.1], tall: [-0.29, 0.09], turn: -6, depth: 1 },
      { id: 'flask', size: 0.36, wide: [0.23, 0.02], tall: [0.34, -0.07], turn: 12, depth: 0.6 },
      { id: 'charger', size: 0.27, wide: [-0.36, -0.13], tall: [-0.3, -0.1], turn: -14, depth: 0.3 },
      { id: 'ball', size: 0.13, wide: [0.35, 0.27], tall: [0.32, 0.14], turn: 0, depth: 1 },
    ],
  },
  {
    id: 'weekend',
    title: 'Weekend trek',
    line: 'Chai at six, trek at seven. Same bag, no change of plans.',
    place: 'mountains',
    things: [
      { id: 'boots', size: 0.38, wide: [-0.24, 0.07], tall: [-0.32, -0.06], turn: -10, depth: 0.8 },
      { id: 'thermos', size: 0.4, wide: [0.21, 0.03], tall: [0.35, -0.07], turn: 12, depth: 0.7 },
      // Photographed upside down.
      { id: 'camera', size: 0.26, wide: [0.34, 0.23], tall: [0.3, 0.14], turn: 172, depth: 1 },
      { id: 'bottle', size: 0.33, wide: [-0.36, 0.21], tall: [-0.33, 0.14], turn: 13, depth: 0.5 },
    ],
  },
];

/** Whose photos those are. */
export const BAGFUL_PHOTOS = [...new Set(BAGFULS.flatMap(({ place, things }) => [place, ...things.map(({ id }) => id)]))];
