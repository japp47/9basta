import { FOUNDING_MEMBER_LIMIT, type CityId } from '@/constants/catalog';
import type { RegisterRequest } from '@/features/chhutti/schemas';
import type { Member } from '@/features/klub/schemas';
import type { WaitlistRequest } from '@/features/waitlist/schemas';
import { LAUNCH_SEED, type MockSeed } from './seed';

/**
 * In-memory stand-in for the backend. It enforces the rules the real server must enforce
 * (one vote per member, members-only actions, capped meetup spots), so the UI is built against the right contract.
 */
export interface MockDb extends MockSeed {
  /** One entry per contact, so joining twice changes the choice and never adds a second place. */
  waitlist: Map<string, WaitlistRequest>;
  /** The Chhutti register, one entry per contact for the same reason. */
  register: Map<string, RegisterRequest>;
  /** The member behind the session cookie. A real server reads an HttpOnly cookie. */
  session: Member | null;
  ballots: Map<number, string>;
  upvotes: Map<string, Set<number>>;
  backers: Map<string, Set<number>>;
  rsvps: Map<string, Set<number>>;
  nextMemberNumber: number;
  nextBuildId: number;
}

export function createDb(seed: MockSeed = LAUNCH_SEED): MockDb {
  return {
    ...structuredClone(seed),
    waitlist: new Map(),
    register: new Map(),
    session: null,
    ballots: new Map(),
    upvotes: new Map(),
    backers: new Map(),
    rsvps: new Map(),
    nextMemberNumber: seed.stats.members + 1,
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
