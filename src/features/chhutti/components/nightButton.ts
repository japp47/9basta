import { cn } from '@/lib/cn';

const LOOK = {
  lamp: 'bg-lamp text-night-deep hover:bg-chalk-fixed',
  line: 'border-[1.5px] border-dust text-chalk-fixed hover:border-chalk-fixed hover:bg-night-raised',
} as const;

/** Buttons on the night. Same size and press as the site's, without the ink shadow that disappears on a dark ground. */
export function nightButton(look: keyof typeof LOOK, className?: string): string {
  return cn(
    'inline-flex h-[52px] select-none items-center justify-center gap-2.5 rounded-full px-6 text-[15px] font-semibold whitespace-nowrap no-underline',
    'transition-[transform,background-color,border-color] duration-200 ease-(--ease-soft) hover:-translate-y-0.5 active:translate-y-0 active:scale-[.98]',
    'disabled:pointer-events-none disabled:opacity-50',
    LOOK[look],
    className,
  );
}
