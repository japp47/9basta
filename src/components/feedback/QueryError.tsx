import { BRAND } from '@/constants/colours';
import { Gathri } from '@/components/brand/Gathri';
import { Button } from '@/components/ui/Button';
import { toUserMessage } from '@/api/errors';
import { cn } from '@/lib/cn';

interface QueryErrorProps {
  error: unknown;
  onRetry: () => void;
  title?: string;
  className?: string;
}

/** Inline error for a failed section: what happened, and a way to try again. */
export function QueryError({ error, onRetry, title = 'This did not load', className }: QueryErrorProps) {
  return (
    <div role="alert" className={cn('flex flex-col items-start gap-4 rounded-tile border-[1.5px] border-dashed border-ink bg-paper p-6 sm:flex-row sm:items-center', className)}>
      <Gathri size={44} mood="out" color={BRAND.INK} bg={BRAND.PAPER} />
      <div className="flex flex-1 flex-col gap-1">
        <p className="font-semibold">{title}</p>
        <p className="text-sm text-body">{toUserMessage(error)}</p>
      </div>
      <Button variant="ink" size="sm" onClick={onRetry}>
        Try again
      </Button>
    </div>
  );
}
