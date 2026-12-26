import type { Packed } from './drift';
import type { ThingId } from './things';

/** What really ends up in a school's lost property. */
export const LOST: readonly Packed[] = [
  { id: 'tiffin', size: 0.42, wide: [-0.33, -0.12], tall: [-0.27, -0.27], turn: -12, depth: 0.7 },
  { id: 'ball', size: 0.17, wide: [0.21, -0.32], tall: [0.3, -0.34], turn: 0, depth: 1 },
  { id: 'cap', size: 0.32, wide: [0.35, -0.06], tall: [0.26, -0.2], turn: 11, depth: 0.6 },
  { id: 'notebook', size: 0.27, wide: [-0.24, 0.32], tall: [-0.3, 0.25], turn: -9, depth: 0.5 },
  { id: 'bottle', size: 0.36, wide: [0.27, 0.27], tall: [0.34, 0.28], turn: 18, depth: 0.9 },
  { id: 'keys', size: 0.19, wide: [-0.13, -0.34], tall: [0, 0.35], turn: 14, depth: 0.8 },
];
export const LOST_PHOTOS: ReadonlyArray<ThingId | 'oldClassroom'> = ['oldClassroom', ...LOST.map(({ id }) => id)];
