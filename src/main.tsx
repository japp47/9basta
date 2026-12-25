import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { RouterProvider } from 'react-router';
import { Providers } from '@/app/Providers';
import { router } from '@/app/router';
import { env } from '@/config/env';
import { showSelfXssWarning } from '@/security/consoleWarning';
import '@/styles/index.css';

async function startMockApi(): Promise<void> {
  if (!env.enableApiMocks) return;
  const { worker } = await import('@/mocks/browser');
  await worker.start({ onUnhandledFrame: 'bypass', quiet: true });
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
