import { BRAND } from '@/constants/colours';
import type { ReactNode } from 'react';
import { Gathri } from '@/components/brand/Gathri';

interface EmptyStateProps {
  title: string;
  body: string;
  action?: ReactNode;
}

export function EmptyState({ title, body, action }: EmptyStateProps) {
  return (
    <div className="flex flex-col items-center gap-4 rounded-tile bg-chalk px-6 py-14 text-center">
      <Gathri size={72} mood="sleepy" color={BRAND.INK} bg={BRAND.CHALK} />
      <h3 className="font-display text-display-sm font-bold">{title}</h3>
      <p className="max-w-sm text-body">{body}</p>
      {action}
    </div>
  );
}
