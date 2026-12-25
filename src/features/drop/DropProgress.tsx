import { ProgressBar } from '@/components/ui/ProgressBar';
import { Skeleton } from '@/components/ui/Skeleton';
import { formatCount } from '@/lib/format';
import { cn } from '@/lib/cn';
import { useCurrentDrop } from './useCurrentDrop';

interface DropProgressProps {
  variant?: 'full' | 'compact' | 'dark';
  className?: string;
}

/** Live stock for the current numbered drop. Fails quiet: the page still works without it. */
export function DropProgress({ variant = 'full', className }: DropProgressProps) {
  const { data: drop, isPending, isError } = useCurrentDrop();

  if (isPending) return <Skeleton className={cn('h-10 max-w-[470px]', className)} />;
  if (isError) return null;

  const left = drop.size - drop.sold;
  const label = `Drop ${drop.number}: ${formatCount(left)} of ${formatCount(drop.size)} left`;

  if (variant === 'compact' || variant === 'dark') {
    return (
      <div className={cn('flex items-center gap-3', className)}>
        <ProgressBar value={drop.sold} max={drop.size} label={label} size="sm" tone={variant === 'dark' ? 'haldi' : 'ink'} track={variant === 'dark' ? 'dark' : 'line'} className="flex-1" />
        <span className="tabular-nums text-xs whitespace-nowrap">
          {formatCount(left)} of {formatCount(drop.size)} left
        </span>
      </div>
    );
  }

  return (
    <div className={cn('flex max-w-[470px] flex-col gap-2', className)}>
      <div className="flex justify-between tabular-nums text-xs">
        <span>{formatCount(drop.sold)} sold</span>
        <span className="font-medium text-mitti">
          {formatCount(left)} of {formatCount(drop.size)} left
        </span>
      </div>
      <ProgressBar value={drop.sold} max={drop.size} label={label} animate />
      <p className="text-[13px] text-muted">
        No restock, no &ldquo;ek aur bana do&rdquo;. Numbered 001–{drop.size}, and the Klub got in {drop.klubEarlyHours} hours early.
      </p>
    </div>
  );
}
