import { DROP_SIZE, FOUNDING_MEMBER_LIMIT, type CityId } from '@/constants/catalog';
import type { Product } from '@/features/catalog/schemas';
import type { CommunityBuild } from '@/features/community/schemas';
import type { Chapters, Meetup, Member } from '@/features/klub/schemas';
import { SEED_BUILDS, SEED_CHAPTERS, SEED_DROP, SEED_MEETUPS, SEED_PRODUCTS, SEED_STATS, SEED_VOTE } from './seed';

/**
 * In-memory stand-in for the backend. It enforces the rules the real server must enforce
 * (one vote per member, members-only actions, capped meetup spots), so the UI is built against the right contract.
 */
export interface MockDb {
  products: Product[];
  drop: typeof SEED_DROP;
  stats: typeof SEED_STATS;
  vote: typeof SEED_VOTE;
  chapters: Chapters;
  builds: CommunityBuild[];
  meetups: Meetup[];
  /** The member behind the session cookie. A real server reads an HttpOnly cookie. */
  session: Member | null;
  ballots: Map<number, string>;
  upvotes: Map<string, Set<number>>;
  backers: Map<string, Set<number>>;
  rsvps: Map<string, Set<number>>;
  nextMemberNumber: number;
  nextBuildId: number;
}

export function createDb(): MockDb {
  return {
    products: structuredClone(SEED_PRODUCTS),
    drop: { ...SEED_DROP, size: DROP_SIZE },
    stats: { ...SEED_STATS },
    vote: structuredClone(SEED_VOTE),
    chapters: structuredClone(SEED_CHAPTERS),
    builds: structuredClone(SEED_BUILDS),
    meetups: structuredClone(SEED_MEETUPS),
    session: null,
    ballots: new Map(),
    upvotes: new Map(),
    backers: new Map(),
    rsvps: new Map(),
    nextMemberNumber: SEED_STATS.members + 1,
    nextBuildId: 200,
  };
}

export function addMember(db: MockDb, name: string, city: CityId): Member {
  const number = db.nextMemberNumber;
  db.nextMemberNumber += 1;
  db.stats.members += 1;
  const isFounder = number <= FOUNDING_MEMBER_LIMIT;
  if (isFounder) db.stats.foundingLeft = Math.max(0, db.stats.foundingLeft - 1);
  const member: Member = { number, name, city, isFounder };
  db.session = member;
  return member;
}
