import { APP_ERROR_KIND } from '@/api/errors';
import { SAMPLE_SEED } from '@/mocks/sampleSeed';
import { loadSampleData } from '@/test/sampleData';
import { upvoteBuild } from '@/features/community/api';
import { castBallot, fetchMe, fetchMeetups, joinKlub, rsvpMeetup } from './api';

/**
 * The contract the real backend must keep. The UI hides these paths, but anyone can replay a request,
 * so the server is what enforces them.
 */
describe('Klub API contract', () => {
  beforeEach(loadSampleData);

  it('treats "not joined" as no member, not an error', async () => {
    await expect(fetchMe()).resolves.toBeNull();
  });

  it('refuses votes and upvotes from visitors', async () => {
    await expect(castBallot(SAMPLE_SEED.vote.id, 'neel')).rejects.toMatchObject({ kind: APP_ERROR_KIND.UNAUTHORIZED });
    await expect(upvoteBuild('b-104')).rejects.toMatchObject({ kind: APP_ERROR_KIND.UNAUTHORIZED });
  });

  it('counts one ballot and one upvote per member number', async () => {
    await joinKlub({ name: 'Jas', city: 'knp' });
    await expect(castBallot(SAMPLE_SEED.vote.id, 'neel')).resolves.toMatchObject({ myBallot: 'neel' });
    await expect(castBallot(SAMPLE_SEED.vote.id, 'kesar')).rejects.toMatchObject({ kind: APP_ERROR_KIND.CONFLICT });
    await expect(upvoteBuild('b-104')).resolves.toMatchObject({ upvotes: 1043, hasUpvoted: true });
    await expect(upvoteBuild('b-104')).rejects.toMatchObject({ kind: APP_ERROR_KIND.CONFLICT });
  });

  it('gives a meetup spot only to members, once each, and never past the cap', async () => {
    await expect(rsvpMeetup('m-102')).rejects.toMatchObject({ kind: APP_ERROR_KIND.UNAUTHORIZED });
    await joinKlub({ name: 'Jas', city: 'knp' });
    await expect(rsvpMeetup('m-102')).resolves.toMatchObject({ going: 23, isGoing: true });
    await expect(rsvpMeetup('m-102')).rejects.toMatchObject({ kind: APP_ERROR_KIND.CONFLICT });
    await expect(rsvpMeetup('m-105')).rejects.toMatchObject({ kind: APP_ERROR_KIND.CONFLICT });
    await expect(rsvpMeetup('nope')).rejects.toMatchObject({ kind: APP_ERROR_KIND.NOT_FOUND });
    const { meetups } = await fetchMeetups();
    expect(meetups.find((meetup) => meetup.id === 'm-105')).toMatchObject({ going: 50, spots: 50, isGoing: false });
  });
});
