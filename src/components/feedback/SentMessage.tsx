import type { ReactNode } from 'react';
import { cn } from '@/lib/cn';

/** The form this replaced had the keyboard, and was often taller, so the page has just moved. */
function arrive(message: HTMLDivElement | null): void {
  message?.focus({ preventScroll: true });
  message?.scrollIntoView({ block: 'nearest', behavior: 'instant' });
}

/** What takes a form's place once it has been sent. It takes over the keyboard, and scrolls into view if it landed outside it. */
export function SentMessage({ className, children }: { className?: string; children: ReactNode }) {
  return (
    <div ref={arrive} role="status" tabIndex={-1} className={cn('scroll-mt-[calc(var(--nav-height)+1.5rem)] scroll-mb-10 outline-none lg:scroll-mt-10', className)}>
      {children}
    </div>
  );
}
