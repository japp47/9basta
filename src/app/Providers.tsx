import { QueryClientProvider, type QueryClient } from '@tanstack/react-query';
import { useState, type ReactNode } from 'react';
import { Toaster } from 'sonner';
import { createQueryClient } from './queryClient';

export function Providers({ children, client }: { children: ReactNode; client?: QueryClient }) {
  const [queryClient] = useState(() => client ?? createQueryClient());
  return (
    <QueryClientProvider client={queryClient}>
      {children}
      <Toaster position="bottom-center" toastOptions={{ className: 'font-sans', style: { borderRadius: 16, border: '1.5px solid var(--color-ink)', background: 'var(--color-paper)', color: 'var(--color-ink)' } }} />
    </QueryClientProvider>
  );
}
