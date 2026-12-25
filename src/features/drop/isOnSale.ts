import type { Drop } from './schemas';

/** A bag can be bought only while its own drop is live. Unknown or still loading means no. */
export function isOnSale(drop: Drop | undefined, slug: string): boolean {
  return drop?.stage === 'live' && drop.productSlug === slug;
}
