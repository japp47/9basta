import { cn } from '@/lib/cn';

interface ProgressBarProps {
  value: number;
  max: number;
  label: string;
  tone?: 'ink' | 'haldi' | 'mitti' | 'neel';
  track?: 'warm' | 'line' | 'dark';
  size?: 'sm' | 'md';
  animate?: boolean;
  className?: string;
}

const TONE = { ink: 'bg-ink', haldi: 'bg-haldi', mitti: 'bg-mitti', neel: 'bg-neel' } as const;
const TRACK = { warm: 'bg-[rgb(199_136_13/0.16)]', line: 'bg-line', dark: 'bg-ink-line' } as const;
const SIZE = { sm: 'h-1.5', md: 'h-2.5' } as const;

export function ProgressBar({ value, max, label, tone = 'ink', track = 'warm', size = 'md', animate = false, className }: ProgressBarProps) {
  const pct = max > 0 ? Math.min(100, Math.max(0, (value / max) * 100)) : 0;
  return (
    <div
      role="progressbar"
      aria-label={label}
      aria-valuemin={0}
      aria-valuemax={max}
      aria-valuenow={value}
      className={cn('overflow-hidden rounded-full', TRACK[track], SIZE[size], className)}
    >
      <div
        className={cn('h-full rounded-full transition-[width] duration-700 ease-(--ease-soft)', TONE[tone], animate && 'motion-safe:animate-fill')}
        style={{ width: `${pct}%` }}
      />
    </div>
  );
}
