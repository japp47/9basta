import { env } from '@/config/env';
import { logger } from '@/lib/logger';

/**
 * A browser keeps a worker, and the CSP it came with, for as long as its address and its bytes stay the same. Raise the number whenever
 * the CSP changes, or returning visitors keep the old rules.
 */
const MOCK_WORKER_URL = '/mockServiceWorker.js?v=2';
/** How long the page may wait for the mock before it shows without it. */
const MOCK_START_LIMIT_MS = 4_000;

async function startWorker(): Promise<void> {
  const { worker } = await import('@/mocks/browser');
  await worker.start({ onUnhandledFrame: 'bypass', quiet: true, serviceWorker: { url: MOCK_WORKER_URL } });
}

/**
 * Never rejects and never hangs. A browser that blocks site data, or a worker file that did not arrive, costs the lists on the
 * page (each says so and offers a retry), not the page itself.
 */
export async function startMockApi(): Promise<void> {
  if (!env.enableApiMocks) return;
  let timer: number | undefined;
  const limit = new Promise<void>((resolve) => {
    timer = window.setTimeout(resolve, MOCK_START_LIMIT_MS);
  });
  try {
    await Promise.race([startWorker(), limit]);
  } catch (error) {
    logger.error('The mock API did not start', error);
  } finally {
    window.clearTimeout(timer);
  }
}
