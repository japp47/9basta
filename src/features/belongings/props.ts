import hook from './photos/hook.webp';
import shirt from './photos/shirt.webp';
import wall from './photos/wall.webp';

/** Real things that hold a scene together: a steel hook, a plaster wall with its lower half painted like every school's, a white shirt. */
export const PROPS = {
  hook: { src: hook, width: 111, height: 260 },
  shirt: { src: shirt, width: 1842, height: 1083 },
  wall: { src: wall, width: 1600, height: 1000 },
} as const;
export type PropId = keyof typeof PROPS;
