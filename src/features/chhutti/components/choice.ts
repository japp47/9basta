import { cn } from '@/lib/cn';

/** A radio drawn as a pill. The input inside it is visually hidden, so the pill carries the focus ring. */
export const choiceChip = (isChosen: boolean): string =>
  cn(
    'flex h-12 cursor-pointer items-center rounded-full border-[1.5px] px-5 font-semibold transition-colors',
    'has-focus-visible:outline-3 has-focus-visible:outline-offset-3 has-focus-visible:outline-lamp',
    isChosen ? 'border-chalk bg-chalk text-night-deep' : 'border-night-line text-dust hover:border-dust',
  );
