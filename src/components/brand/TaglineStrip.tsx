import { TAGLINES } from '@/constants/copy';
import { Charm } from './Charm';

const LOOP_COPIES = ['a', 'b'] as const;

function Track({ hidden }: { hidden: boolean }) {
  return (
    <ul className="flex shrink-0 items-center whitespace-nowrap" aria-hidden={hidden || undefined}>
      {TAGLINES.map((line, index) => (
        <li key={line.id} className="flex items-center">
          <span>{line.text}</span>
          {/* Each charm leans its own way, like it was pressed in by hand. */}
          <span className="mx-[.36em] block size-[1.05em] shrink-0 [&_svg]:size-full" style={{ rotate: `${index % 2 === 0 ? -9 : 8}deg` }} aria-hidden="true">
            <Charm id={line.charm} size={96} />
          </span>
        </li>
      ))}
    </ul>
  );
}

/**
 * The brand in a few lines, drifting past in very large type with the Jaali's charms in between. It stops on hover, with the
 * site's pause switch, and stands still under reduced motion. The second copy only closes the loop, so it is hidden.
 */
export function TaglineStrip() {
  return (
    <section aria-label="9Basta in a few lines" className="group overflow-hidden bg-cream py-[.42em] headline text-[clamp(2.5rem,1.4rem+4.4vw,5.75rem)] leading-none text-ink dark:border-t dark:border-line">
      <div className="flex w-max will-change-transform motion-safe:animate-marquee group-hover:[animation-play-state:paused]">
        {LOOP_COPIES.map((copy) => (
          <Track key={copy} hidden={copy === 'b'} />
        ))}
      </div>
    </section>
  );
}
