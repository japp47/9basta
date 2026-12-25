import { createDb } from '@/mocks/db';
import { createHandlers } from '@/mocks/handlers';
import { SAMPLE_SEED } from '@/mocks/sampleSeed';
import { server } from '@/mocks/server';

/** Swaps the launch data for a busy, live site: members, votes, builds, meetups and a drop on sale. */
export function loadSampleData(): void {
  server.resetHandlers(...createHandlers(createDb(SAMPLE_SEED)));
}
