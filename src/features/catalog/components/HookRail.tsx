import { useRef } from 'react';
import { Link } from 'react-router';
import { BAG_COLOURS, type BagColourId } from '@/constants/catalog';
import { CORE_22L_SLUG, klubSection, productPath, SECTION_IDS, WAITLIST_PATH } from '@/constants/routes';
import { SchoolWall, WallHook } from '@/features/belongings/SchoolWall';
import { BUILD_PARAM } from '@/features/builder/buildParams';
import { DROP_COPY } from '@/features/drop/copy';
import { useDropStage } from '@/features/drop/useCurrentDrop';
import { bagStill, type BagStill } from '../bagStills';
import { priceText } from '../priceText';
import type { Product } from '../schemas';
import { useSwings } from '../useSwings';

const EMPTY_HOOKS = ['a', 'b', 'c', 'd', 'e'] as const;
const CORE_ON_HOOKS = ['stone', 'neem', 'terra'] as const satisfies readonly BagColourId[];
const PLACE = 'relative flex w-[60vw] max-w-[270px] shrink-0 snap-center flex-col items-center lg:w-auto lg:max-w-none lg:flex-1';
const HOOK = 'relative z-0 w-[clamp(34px,3.2vw,48px)] translate-x-[8%]';

interface Hanging {
  key: string;
  name: string;
  detail: string;
  still: BagStill;
  to: string;
  label: string;
}

/** What to do about this bag today. */
function nextStep(product: Product): { to: string; label: string } {
  if (!product.slug) return { to: klubSection(SECTION_IDS.KLUB_VOTE), label: 'Vote on its colour' };
  if (product.status === 'waitlist') return { to: productPath(product.slug), label: 'Join the waitlist' };
  return { to: productPath(product.slug), label: product.status === 'available' ? 'Buy it' : 'Design yours' };
}

/** One hook per bag. The Core comes in colours, so it gets a hook for each of these. */
function toHooks(product: Product): Hanging[] {
  const { visual } = product;
  const step = nextStep(product);
  const colours = visual.kind === 'bag' && product.slug === CORE_22L_SLUG ? CORE_ON_HOOKS : null;
  if (!colours || visual.kind !== 'bag') {
    const still = bagStill(visual);
    return still ? [{ key: product.id, name: product.name, detail: priceText(product), still, ...step }] : [];
  }
  return colours.flatMap((colour) => {
    const still = bagStill({ ...visual, colour });
    const { label } = BAG_COLOURS[colour];
    return still ? [{ key: `${product.id}-${colour}`, name: product.name, detail: `${label}, ${priceText(product)}`, still, to: `${step.to}?${BUILD_PARAM.COLOUR}=${colour}`, label: step.label }] : [];
  });
}

interface HookRailProps {
  title: string;
  /** Missing while they load: the hooks are there, the bags are not yet. */
  bags: readonly Product[] | undefined;
}

/** The front of the shop: every bag on its own hook, on the wall outside a classroom. Brush past one and it swings. */
export function HookRail({ title, bags }: HookRailProps) {
  const rail = useRef<HTMLUListElement>(null);
  const stage = useDropStage();
  const hanging = (bags ?? []).flatMap(toHooks);
  useSwings(rail, hanging.length);

  return (
    <section aria-labelledby="shop-title" className="relative isolate overflow-hidden bg-night text-chalk-fixed">
      <SchoolWall />
      <div className="wrap flex flex-col gap-3 pt-8 sm:flex-row sm:items-end sm:justify-between sm:gap-10 lg:pt-10">
        <h1 id="shop-title" className="headline text-[clamp(3.25rem,1rem+6vw,6.5rem)] leading-[.84]">
          {title}
        </h1>
        <div className="flex max-w-[38ch] flex-col gap-1.5 text-base leading-snug font-semibold sm:pb-2 sm:text-right">
          <p>Everyone&apos;s bag hung outside the classroom. Nobody ever took the wrong one.</p>
          <p>
            {DROP_COPY[stage].status}.{' '}
            {stage === 'waitlist' && (
              <Link to={WAITLIST_PATH} className="text-lamp underline underline-offset-4">
                Join the waitlist
              </Link>
            )}
          </p>
        </div>
      </div>
      <ul ref={rail} aria-label="Bags" className="flex snap-x snap-mandatory gap-2 overflow-x-auto overflow-y-hidden px-[20vw] pt-8 pb-10 [scrollbar-width:none] lg:mx-auto lg:max-w-[1344px] lg:gap-0 lg:overflow-visible lg:px-6 lg:pt-10 lg:pb-14">
        {bags === undefined &&
          EMPTY_HOOKS.map((key) => (
            <li key={key} className={PLACE}>
              <WallHook className={HOOK} />
              <span className="h-[clamp(350px,46svh,490px)]" />
            </li>
          ))}
        {hanging.map(({ key, name, detail, still, to, label }) => (
            <li key={key} className={PLACE}>
              <WallHook className={HOOK} />
              <Link to={to} aria-label={`${name}, ${detail}. ${label}`} draggable={false} data-swing="" className="relative z-1 -mt-[clamp(14px,1.5vw,22px)] block origin-[50%_1.5%] cursor-grab select-none active:cursor-grabbing">
                <img
                  src={still.src}
                  width={still.width}
                  height={still.height}
                  alt=""
                  draggable={false}
                  className="h-[clamp(240px,min(35svh,27vw),380px)] max-lg:h-[clamp(280px,40svh,360px)] w-auto max-w-none drop-shadow-[22px_26px_22px_rgb(0_0_0/.6)] transition-[filter] duration-300 hover:brightness-110"
                />
              </Link>
              <div className="mt-5 flex flex-col items-center gap-1 text-center">
                <h2 className="headline text-[24px] leading-none lg:text-[26px]">{name}</h2>
                <p className="text-base">{detail}</p>
                <Link to={to} className="mt-1 inline-flex min-h-11 items-center font-semibold text-lamp underline underline-offset-4">
                  {label}
                </Link>
              </div>
            </li>
        ))}
      </ul>
    </section>
  );
}
