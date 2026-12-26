import { delay, http, HttpResponse } from 'msw';
import { env } from '@/config/env';
import { HTTP_STATUS } from '@/constants/http';
import { ENDPOINTS } from '@/api/endpoints';
import { BUILD_SORTS, ShareBuildRequestSchema, type CommunityBuild } from '@/features/community/schemas';
import { RegisterRequestSchema } from '@/features/chhutti/schemas';
import { JoinRequestSchema, SubscribeRequestSchema, type Chapters, type Meetup, type Vote } from '@/features/klub/schemas';
import { WaitlistRequestSchema } from '@/features/waitlist/schemas';
import { addMember, createDb, type MockDb } from './db';

const MOCK_LATENCY_MS = 450;
const RESERVED_NAMES = new Set(['admin', 'gathri', '9basta']);

const url = (path: string): string => `${env.apiBaseUrl}${path}`;
const latency = (): Promise<void> => delay(env.mode === 'test' ? 0 : MOCK_LATENCY_MS);

function fieldErrors(issues: ReadonlyArray<{ path: PropertyKey[]; message: string }>): Record<string, string> {
  return Object.fromEntries(issues.map((issue) => [String(issue.path[0] ?? 'form'), issue.message]));
}

function voteFor(db: MockDb): Vote {
  return { ...db.vote, myBallot: db.session ? (db.ballots.get(db.session.number) ?? null) : null };
}

function buildFor(db: MockDb, build: CommunityBuild): CommunityBuild {
  const voters = db.upvotes.get(build.id);
  return { ...build, hasUpvoted: Boolean(db.session && voters?.has(db.session.number)) };
}

function chaptersFor(db: MockDb): Chapters {
  return {
    ...db.chapters,
    forming: db.chapters.forming.map((city) => ({
      ...city,
      hasBacked: Boolean(db.session && db.backers.get(city.id)?.has(db.session.number)),
    })),
  };
}

function meetupFor(db: MockDb, meetup: Meetup): Meetup {
  return { ...meetup, isGoing: Boolean(db.session && db.rsvps.get(meetup.id)?.has(db.session.number)) };
}

const notAMember = () => HttpResponse.json({ message: 'Join the Klub first.' }, { status: HTTP_STATUS.UNAUTHORIZED });

export function createHandlers(db: MockDb = createDb()) {
  return [
    http.get(url(ENDPOINTS.PRODUCTS), async () => {
      await latency();
      return HttpResponse.json(db.products);
    }),

    http.get(url(ENDPOINTS.CURRENT_DROP), async () => {
      await latency();
      return HttpResponse.json(db.drop);
    }),

    http.post(url(ENDPOINTS.DROP_WAITLIST), async ({ request }) => {
      await latency();
      const parsed = WaitlistRequestSchema.safeParse(await request.json());
      if (!parsed.success) return HttpResponse.json({ fieldErrors: fieldErrors(parsed.error.issues) }, { status: HTTP_STATUS.UNPROCESSABLE });
      db.waitlist.set(parsed.data.contact.toLowerCase(), parsed.data);
      return HttpResponse.json({ ok: true });
    }),

    http.get(url(ENDPOINTS.KLUB_STATS), async () => {
      await latency();
      return HttpResponse.json(db.stats);
    }),

    http.get(url(ENDPOINTS.KLUB_ME), async () => {
      await latency();
      return HttpResponse.json({ member: db.session ?? null });
    }),

    http.post(url(ENDPOINTS.KLUB_MEMBERS), async ({ request }) => {
      await latency();
      const parsed = JoinRequestSchema.safeParse(await request.json());
      if (!parsed.success) return HttpResponse.json({ fieldErrors: fieldErrors(parsed.error.issues) }, { status: HTTP_STATUS.UNPROCESSABLE });
      if (RESERVED_NAMES.has(parsed.data.name.toLowerCase())) {
        return HttpResponse.json({ fieldErrors: { name: 'That name is taken. Try another.' } }, { status: HTTP_STATUS.UNPROCESSABLE });
      }
      if (db.session) return HttpResponse.json(db.session);
      // A public preview forgets everything on a refresh, so nobody may become a member, vote or be counted there.
      if (env.isPreview) return HttpResponse.json({ ...parsed.data, number: db.nextMemberNumber, isFounder: false }, { status: HTTP_STATUS.CREATED });
      return HttpResponse.json(addMember(db, parsed.data.name, parsed.data.city), { status: HTTP_STATUS.CREATED });
    }),

    http.post(url(ENDPOINTS.KLUB_SUBSCRIBE), async ({ request }) => {
      await latency();
      const parsed = SubscribeRequestSchema.safeParse(await request.json());
      if (!parsed.success) return HttpResponse.json({ fieldErrors: fieldErrors(parsed.error.issues) }, { status: HTTP_STATUS.UNPROCESSABLE });
      return HttpResponse.json({ ok: true });
    }),

    http.post(url(ENDPOINTS.CHHUTTI_REGISTER), async ({ request }) => {
      await latency();
      const parsed = RegisterRequestSchema.safeParse(await request.json());
      if (!parsed.success) return HttpResponse.json({ fieldErrors: fieldErrors(parsed.error.issues) }, { status: HTTP_STATUS.UNPROCESSABLE });
      db.register.set(parsed.data.contact.toLowerCase(), parsed.data);
      return HttpResponse.json({ ok: true });
    }),

    http.get(url(ENDPOINTS.CURRENT_VOTE), async () => {
      await latency();
      return HttpResponse.json(voteFor(db));
    }),

    http.post(url(ENDPOINTS.VOTE_BALLOTS), async ({ request, params }) => {
      await latency();
      if (!db.session) return notAMember();
      if (params.voteId !== db.vote.id) return HttpResponse.json({}, { status: HTTP_STATUS.NOT_FOUND });
      if (db.ballots.has(db.session.number)) return HttpResponse.json({}, { status: HTTP_STATUS.CONFLICT });
      const body: unknown = await request.json();
      const optionId = typeof body === 'object' && body !== null && 'optionId' in body ? String(body.optionId) : '';
      const option = db.vote.options.find((candidate) => candidate.id === optionId);
      if (!option) return HttpResponse.json({ fieldErrors: { optionId: 'Pick one of the options.' } }, { status: HTTP_STATUS.UNPROCESSABLE });
      option.votes += 1;
      db.ballots.set(db.session.number, option.id);
      return HttpResponse.json(voteFor(db));
    }),

    http.get(url(ENDPOINTS.BUILDS), async ({ request }) => {
      await latency();
      const sortParam = new URL(request.url).searchParams.get('sort');
      const sort = BUILD_SORTS.find((candidate) => candidate === sortParam) ?? 'top';
      const list = [...db.builds].sort((a, b) => (sort === 'top' ? b.upvotes - a.upvotes : b.id.localeCompare(a.id)));
      return HttpResponse.json(list.map((build) => buildFor(db, build)));
    }),

    http.post(url(ENDPOINTS.BUILDS), async ({ request }) => {
      await latency();
      if (!db.session) return notAMember();
      const parsed = ShareBuildRequestSchema.safeParse(await request.json());
      if (!parsed.success) return HttpResponse.json({ fieldErrors: fieldErrors(parsed.error.issues) }, { status: HTTP_STATUS.UNPROCESSABLE });
      const build: CommunityBuild = {
        id: `b-${db.nextBuildId}`,
        ...parsed.data,
        author: { name: db.session.name, number: db.session.number },
        city: db.session.city,
        upvotes: 0,
        hasUpvoted: false,
        madeInDrop: null,
      };
      db.nextBuildId += 1;
      db.builds.push(build);
      return HttpResponse.json(build, { status: HTTP_STATUS.CREATED });
    }),

    http.post(url(ENDPOINTS.BUILD_UPVOTES), async ({ params }) => {
      await latency();
      if (!db.session) return notAMember();
      const build = db.builds.find((candidate) => candidate.id === params.buildId);
      if (!build) return HttpResponse.json({}, { status: HTTP_STATUS.NOT_FOUND });
      const voters = db.upvotes.get(build.id) ?? new Set<number>();
      if (voters.has(db.session.number)) return HttpResponse.json({}, { status: HTTP_STATUS.CONFLICT });
      voters.add(db.session.number);
      db.upvotes.set(build.id, voters);
      build.upvotes += 1;
      return HttpResponse.json(buildFor(db, build));
    }),

    http.get(url(ENDPOINTS.CHAPTERS), async () => {
      await latency();
      return HttpResponse.json(chaptersFor(db));
    }),

    http.get(url(ENDPOINTS.MEETUPS), async () => {
      await latency();
      return HttpResponse.json({ meetups: db.meetups.map((meetup) => meetupFor(db, meetup)) });
    }),

    http.post(url(ENDPOINTS.MEETUP_RSVPS), async ({ params }) => {
      await latency();
      if (!db.session) return notAMember();
      const meetup = db.meetups.find((candidate) => candidate.id === params.meetupId);
      if (!meetup) return HttpResponse.json({}, { status: HTTP_STATUS.NOT_FOUND });
      const guests = db.rsvps.get(meetup.id) ?? new Set<number>();
      // One spot per member number, and never past the cap: the client's "Full" label is only a hint.
      if (guests.has(db.session.number) || meetup.going >= meetup.spots) return HttpResponse.json({}, { status: HTTP_STATUS.CONFLICT });
      guests.add(db.session.number);
      db.rsvps.set(meetup.id, guests);
      meetup.going += 1;
      return HttpResponse.json(meetupFor(db, meetup), { status: HTTP_STATUS.CREATED });
    }),

    http.post(url(ENDPOINTS.CITY_BACKERS), async ({ params }) => {
      await latency();
      if (!db.session) return notAMember();
      const city = db.chapters.forming.find((candidate) => candidate.id === params.cityId);
      if (!city) return HttpResponse.json({}, { status: HTTP_STATUS.NOT_FOUND });
      const backers = db.backers.get(city.id) ?? new Set<number>();
      if (!backers.has(db.session.number)) {
        backers.add(db.session.number);
        db.backers.set(city.id, backers);
        city.members += 1;
      }
      return HttpResponse.json(chaptersFor(db));
    }),
  ];
}
