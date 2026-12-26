import { Link } from 'react-router';
import { HandNote } from '@/components/brand/HandNote';
import { cn } from '@/lib/cn';
import { BAGFUL_PHOTOS } from '@/features/belongings/bagfuls';
import { CreditList } from '@/features/belongings/CreditList';
import { SCENES, type Scene } from './scenes';

const BAG_HEIGHT = 900;

function SceneCard({ scene }: { scene: Scene }) {
  return (
    <Link to={scene.to} className={cn('group relative isolate flex h-[540px] flex-col overflow-hidden rounded-stage p-6 no-underline xl:h-[580px] xl:p-7', scene.look)}>
      {/* Light on the wall behind the bag. */}
      <span aria-hidden="true" className="absolute inset-0 -z-3 bg-[radial-gradient(90%_42%_at_50%_70%,rgb(255_255_255/.34),transparent)] dark:bg-[radial-gradient(78%_40%_at_50%_68%,rgb(255_190_40/.72),rgb(226_132_14/.2)_60%,transparent)]" />
      <span className="flex items-start justify-between gap-3">
        <span className="headline text-[clamp(1.75rem,1.1rem+1vw,2.125rem)] leading-[.98]">{scene.title}</span>
        <span aria-hidden="true" className="flex size-11 shrink-0 items-center justify-center rounded-full bg-paper text-ink transition-transform dark:bg-(--arrow) dark:text-(--arrow-line) duration-300 ease-(--ease-soft) group-hover:-rotate-45 motion-reduce:transition-none">
          <svg viewBox="0 0 20 20" className="size-5" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M3.5 10h13M11 4.5l5.5 5.5-5.5 5.5" />
          </svg>
        </span>
      </span>
      <span className="mt-3 max-w-[28ch] text-base leading-snug">{scene.line}</span>
      <span className="sr-only">{scene.bag.name}</span>
      <img
        src={scene.bag.src}
        width={scene.bag.width}
        height={BAG_HEIGHT}
        alt=""
        loading="lazy"
        decoding="async"
        className="absolute bottom-5 left-1/2 -z-1 h-[57%] w-auto max-w-none -translate-x-1/2 transition-transform duration-500 ease-(--ease-soft) group-hover:-translate-y-2.5 group-hover:rotate-2 motion-reduce:transition-none"
      />
      <HandNote arrow="down-right" arrowSide="after" className="absolute bottom-[62.5%] left-6 xl:left-7">
        {scene.note}
      </HandNote>
    </Link>
  );
}

/** Four moments, each with its bag. Phones swipe through the cards; wider screens show them all. */
export function ScenesSection() {
  return (
    <section aria-labelledby="scenes-title" className="pt-10 pb-24 lg:pt-16 lg:pb-32">
      <div className="wrap mb-8 flex flex-col gap-4 lg:mb-12 lg:flex-row lg:items-end lg:justify-between lg:gap-12">
        <h2 id="scenes-title" className="headline text-[clamp(2.5rem,1rem+5.6vw,6.25rem)]">
          One bag. <br />
          Every scene.
        </h2>
        <p className="max-w-[30ch] text-lg leading-snug text-body lg:pb-2">From Monday&apos;s lecture to Sunday&apos;s trek. Tap a bag to make it yours.</p>
      </div>
      <ul className="wrap flex snap-x snap-mandatory scroll-px-4 gap-3 overflow-x-auto [scrollbar-width:none] sm:grid sm:grid-cols-2 sm:overflow-visible xl:grid-cols-4 xl:gap-4">
        {SCENES.map((scene) => (
          <li key={scene.id} className="w-[80vw] max-w-[330px] shrink-0 snap-start sm:w-auto sm:max-w-none">
            <SceneCard scene={scene} />
          </li>
        ))}
      </ul>
      <div className="wrap mt-4 flex flex-col gap-1 text-sm text-muted">
        <p>Bags shown are our 3D designs.</p>
        <CreditList photos={BAGFUL_PHOTOS} />
      </div>
    </section>
  );
}
