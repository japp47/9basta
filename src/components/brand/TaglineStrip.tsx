import { TAGLINES } from '@/constants/copy';
import { cn } from '@/lib/cn';

const LOOP_COPIES = ['a', 'b'] as const;

interface TaglineStripProps {
  tone?: 'ink' | 'haldi' | 'mitti';
  className?: string;
}

const TONE = {
  ink: 'bg-ink text-haldi',
  haldi: 'bg-haldi text-ink',
  mitti: 'bg-mitti text-paper',
} as const;

function Track({ hidden }: { hidden: boolean }) {
  return (
    <ul className="flex shrink-0 items-center gap-10 pr-10 whitespace-nowrap" aria-hidden={hidden || undefined}>
      {TAGLINES.map((line) => (
        <li key={line.id} className="flex items-center gap-10">
          <span lang={'lang' in line ? line.lang : undefined} className={'lang' in line ? 'font-dev text-[1.15em]' : undefined}>
            {line.text}
          </span>
          <span className="text-[0.6em] opacity-70" aria-hidden="true">
            ✦
          </span>
        </li>
      ))}
    </ul>
  );
}

/**
 * The brand's lines, running slowly across the page. It pauses on hover and focus, with the site's
 * pause switch, and stands still under reduced motion. The second copy only closes the loop, so it is hidden.
 */
export function TaglineStrip({ tone = 'ink', className }: TaglineStripProps) {
  return (
    <section aria-label="9Basta in a few lines" className={cn('group overflow-hidden py-5 font-display text-[clamp(1.5rem,1.1rem+1.4vw,2.5rem)] font-bold tracking-tight', TONE[tone], className)}>
      <div className="flex w-max motion-safe:animate-marquee group-focus-within:[animation-play-state:paused] group-hover:[animation-play-state:paused]">
        {LOOP_COPIES.map((copy) => (
          <Track key={copy} hidden={copy === 'b'} />
        ))}
      </div>
    </section>
  );
}
