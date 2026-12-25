import { useMatches } from 'react-router';

export type PageGround = 'cream' | 'night';

/** Which ground the current page sits on, from its route's `handle`. The nav follows it. */
export function usePageGround(): PageGround {
  const handle = useMatches().at(-1)?.handle;
  const isNight = typeof handle === 'object' && handle !== null && 'ground' in handle && handle.ground === 'night';
  return isNight ? 'night' : 'cream';
}
