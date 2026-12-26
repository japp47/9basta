import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { RouterProvider } from 'react-router';
import { Providers } from '@/app/Providers';
import { router } from '@/app/router';
import { env } from '@/config/env';
import { showSelfXssWarning } from '@/security/consoleWarning';
import '@/styles/index.css';

/**
 * A browser keeps a worker, and the CSP it came with, for as long as its address and its bytes stay the same. Raise the number whenever
 * the CSP changes, or returning visitors keep the old rules.
 */
const MOCK_WORKER_URL = '/mockServiceWorker.js?v=2';

async function startMockApi(): Promise<void> {
  if (!env.enableApiMocks) return;
  const { worker } = await import('@/mocks/browser');
  await worker.start({ onUnhandledFrame: 'bypass', quiet: true, serviceWorker: { url: MOCK_WORKER_URL } });
}

async function start(): Promise<void> {
  showSelfXssWarning();
  await startMockApi();
  const container = document.getElementById('root');
  if (!container) throw new Error('#root missing from index.html');
  createRoot(container).render(
    <StrictMode>
      <Providers>
        <RouterProvider router={router} />
      </Providers>
    </StrictMode>,
  );
}

void start();
