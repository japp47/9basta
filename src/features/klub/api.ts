import type { z } from 'zod';
import { apiRequest } from '@/api/client';
import { ENDPOINTS, withParams } from '@/api/endpoints';
import { isAppError } from '@/api/errors';
import {
  ChaptersSchema,
  KlubStatsSchema,
  MeetupSchema,
  MeetupsSchema,
  MemberSchema,
  OkSchema,
  SessionSchema,
  VoteSchema,
  type Chapters,
  type JoinRequest,
  type KlubStats,
  type Meetup,
  type Meetups,
  type Member,
  type SubscribeRequest,
  type Vote,
} from './schemas';

/** The member behind the current session cookie, or null when not joined. */
export async function fetchMe(signal?: AbortSignal): Promise<Member | null> {
  try {
    const session = await apiRequest(ENDPOINTS.KLUB_ME, SessionSchema, { signal });
    return session.member;
  } catch (error) {
    // A backend that answers 401 for "no session" means the same thing.
    if (isAppError(error, 'unauthorized')) return null;
    throw error;
  }
}

export function joinKlub(body: JoinRequest): Promise<Member> {
  return apiRequest(ENDPOINTS.KLUB_MEMBERS, MemberSchema, { method: 'POST', body });
}

export function fetchKlubStats(signal?: AbortSignal): Promise<KlubStats> {
  return apiRequest(ENDPOINTS.KLUB_STATS, KlubStatsSchema, { signal });
}

export function fetchCurrentVote(signal?: AbortSignal): Promise<Vote> {
  return apiRequest(ENDPOINTS.CURRENT_VOTE, VoteSchema, { signal });
}

export function castBallot(voteId: string, optionId: string): Promise<Vote> {
  return apiRequest(withParams(ENDPOINTS.VOTE_BALLOTS, { voteId }), VoteSchema, { method: 'POST', body: { optionId } });
}

export function fetchChapters(signal?: AbortSignal): Promise<Chapters> {
  return apiRequest(ENDPOINTS.CHAPTERS, ChaptersSchema, { signal });
}

export function backCity(cityId: string): Promise<Chapters> {
  return apiRequest(withParams(ENDPOINTS.CITY_BACKERS, { cityId }), ChaptersSchema, { method: 'POST' });
}

export function fetchMeetups(signal?: AbortSignal): Promise<Meetups> {
  return apiRequest(ENDPOINTS.MEETUPS, MeetupsSchema, { signal });
}

/** Claims a spot. The server checks membership, the cap and one spot per member number. */
export function rsvpMeetup(meetupId: string): Promise<Meetup> {
  return apiRequest(withParams(ENDPOINTS.MEETUP_RSVPS, { meetupId }), MeetupSchema, { method: 'POST' });
}

export function subscribe(body: SubscribeRequest): Promise<z.infer<typeof OkSchema>> {
  return apiRequest(ENDPOINTS.KLUB_SUBSCRIBE, OkSchema, { method: 'POST', body });
}
