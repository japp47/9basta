import type { KlubStats } from './schemas';

/** The number the next member gets, shown as a promise. Null until the Klub has members to count from. */
export function nextMemberNumber(stats: KlubStats | undefined): number | null {
  return stats && stats.members > 0 ? stats.members + 1 : null;
}
