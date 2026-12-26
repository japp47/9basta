import { SpaceKey } from '@/components/ui/SpaceKey';
import { cn } from '@/lib/cn';
import type { OpenState } from './opener';
import type { BagOpener } from './useBagOpener';

interface OpenKeyProps {
  hold: BagOpener['key'];
  state: OpenState;
  /** What is showing while the bag is open. */
  words: { title: string; line: string } | undefined;
  className?: string;
}

/** What opens the bag, in one line you can read as a sentence. The words step aside while it is held. */
export function OpenKey({ hold: { isDown, isSpaceOn, buttonProps }, state: { phase }, words, className }: OpenKeyProps) {
  const isOpen = phase === 'open' || phase === 'full';
  const aside = cn('transition-opacity duration-300', phase !== 'shut' && 'opacity-0');
  return (
    <div className={cn('flex flex-col items-center gap-3 group-data-held/hold:text-chalk-fixed', className)}>
      <div className="grid grid-cols-[1fr_auto_1fr] items-center gap-3 text-base font-semibold whitespace-nowrap sm:text-[17px]">
        <span aria-hidden="true" className={cn('text-right', aside)}>
          Hold
        </span>
        <SpaceKey aria-label="Hold to open the bag" isDown={isDown} isFull={phase === 'full'} takesSpace={isSpaceOn} {...buttonProps} />
        <span aria-hidden="true" className={aside}>
          to open it
        </span>
      </div>
      {/* Its room is always there, so nothing moves when the line comes and goes. */}
      <p aria-live="polite" className="flex h-12 max-w-[34ch] items-start justify-center text-center text-base leading-snug font-semibold text-balance sm:text-[17px]">
        {isOpen && words && (
          <span className="animate-[hold-line_.5s_var(--ease-soft)] motion-reduce:animate-none">
            <span className="sr-only">{words.title}. </span>
            {words.line}
          </span>
        )}
      </p>
    </div>
  );
}
