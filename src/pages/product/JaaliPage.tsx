import { useState } from 'react';
import { Link, useSearchParams } from 'react-router';
import { toast } from 'sonner';
import { Button } from '@/components/ui/Button';
import { Swatch } from '@/components/ui/Swatch';
import { PRICES } from '@/constants/catalog';
import { CHARM_IDS, CHARM_LABEL, CHARM_SET_SIZE, DEFAULT_JAALI_COLOUR, JAALI_COLOUR_IDS, JAALI_COLOURS, JAALI_NAME } from '@/constants/jaali';
import { PAGE_META } from '@/constants/meta';
import { JAALI_20L_SLUG, ROUTES, WAITLIST_SECTION_ID } from '@/constants/routes';
import type { ViewId } from '@/features/bag3d/constants';
import { useCart } from '@/features/cart/store';
import { shopHref } from '@/features/catalog/filters';
import { parseJaaliParams, toJaaliParams, type JaaliSetup } from '@/features/catalog/jaaliLink';
import { PackIt } from '@/features/belongings/PackIt';
import { DROP_COPY } from '@/features/drop/copy';
import { DropProgress } from '@/features/drop/DropProgress';
import { isOnSale } from '@/features/drop/isOnSale';
import { useCurrentDrop } from '@/features/drop/useCurrentDrop';
import { CharmPicker } from '@/features/waitlist/CharmPicker';
import { WaitlistForm } from '@/features/waitlist/WaitlistForm';
import { usePageMeta } from '@/hooks/usePageMeta';
import { formatInr } from '@/lib/format';
import { ProductStage } from './ProductStage';

const FACTS = [
  { id: 'volume', big: '20L', small: 'Everyday size' },
  { id: 'laptop', big: '16"', small: 'Laptop sleeve' },
  { id: 'charms', big: String(CHARM_IDS.length), small: 'Charms to pick' },
] as const;

const DETAILS = [
  { id: 'charms', title: 'Press in, pull out', body: 'Charms push into the slots by hand and come out the same way. New city, new job, new mood: swap them in a minute.' },
  { id: 'bare', title: 'Good with none, too', body: 'Leave the slots empty and it still looks finished. The charms are there if you want them.' },
  { id: 'carry', title: 'College to office', body: 'A padded sleeve for a 16-inch laptop, a bottle pocket on each side, and a handle on top for the metro.' },
] as const;

/** The Drop 001 bag. The colour and charms live in the URL, so a shared link opens the same bag. */
export function JaaliPage() {
  usePageMeta(PAGE_META.jaali);
  const [params, setParams] = useSearchParams();
  const [view, setView] = useState<ViewId>('front');
  const { data: drop } = useCurrentDrop();
  const addToCart = useCart((state) => state.add);
  const setCartOpen = useCart((state) => state.setOpen);
  const setup = parseJaaliParams(params);
  const { colour, charms } = setup;
  const price = PRICES.JAALI_20L + (charms.length > 0 ? PRICES.JAALI_CHARMS : 0);
  const canBuy = isOnSale(drop, JAALI_20L_SLUG);

  function update(change: Partial<JaaliSetup>) {
    // The charms are on the front, so turn back to it to show the change.
    setView('front');
    setParams(toJaaliParams({ ...setup, ...change }), { replace: true, preventScrollReset: true });
  }

  function handleAdd() {
    const detail = [JAALI_COLOURS[colour].label, ...charms.map((id) => CHARM_LABEL[id])].join(', ');
    addToCart({ id: `${JAALI_20L_SLUG}:${toJaaliParams(setup).toString()}`, title: JAALI_NAME, detail, price, build: null });
    toast.success(`Your ${JAALI_NAME} is in the bag.`);
    setCartOpen(true);
  }

  return (
    <>
      <section className="wrap grid items-start gap-10 pt-6 pb-20 lg:grid-cols-[1.15fr_1fr] lg:gap-14">
        <div className="flex flex-col gap-3.5 lg:sticky lg:top-6">
          <nav aria-label="Breadcrumb" className="text-sm text-muted">
            <Link to={ROUTES.HOME} className="text-muted">
              Home
            </Link>{' '}
            /{' '}
            <Link to={shopHref(ROUTES.SHOP, { category: 'bags' })} className="text-muted">
              Bags
            </Link>{' '}
            / <span className="text-ink">{JAALI_NAME}</span>
          </nav>
          <ProductStage model={{ kind: 'jaali', colour, charms }} view={view} onViewChange={setView} ground={JAALI_COLOURS[colour].stage} watermark="जाली" watermarkLang="hi" tag="3D design preview" facts={FACTS} />
        </div>

        <div className="flex flex-col gap-7 lg:pt-8">
          <div className="flex flex-col gap-3">
            <p className="text-sm font-semibold text-mitti">{DROP_COPY[drop?.stage ?? 'waitlist'].status}</p>
            <h1 className="headline text-display-lg">{JAALI_NAME}</h1>
            <p className="max-w-[480px] text-lg leading-relaxed text-body">A clean everyday pack with a front full of slots. Press in the charms that are you.</p>
            <p className="flex flex-wrap items-baseline gap-3 pt-1">
              <span className="text-3xl font-medium tabular-nums" aria-live="polite">
                {formatInr(price)}
              </span>
              <span className="text-sm text-muted">{canBuy ? 'incl. GST' : 'planned price, incl. GST'}</span>
            </p>
            <DropProgress variant="compact" />
          </div>

          <section aria-labelledby="jaali-charms" className="flex flex-col gap-3 border-t border-line pt-5">
            <div className="flex flex-wrap items-baseline justify-between gap-2">
              <h2 id="jaali-charms" className="text-sm font-semibold">
                Charms, up to {CHARM_SET_SIZE}
              </h2>
              <span className="text-sm text-muted tabular-nums">+{formatInr(PRICES.JAALI_CHARMS)} for the set</span>
            </div>
            <CharmPicker value={charms} onChange={(next) => update({ charms: next })} labelledBy="jaali-charms" showLabels className="justify-between sm:justify-start sm:gap-5" />
          </section>

          <section aria-labelledby="jaali-colour" className="flex flex-col gap-3 border-t border-line pt-5">
            <h2 id="jaali-colour" className="text-sm font-semibold">
              Colour
            </h2>
            <div role="radiogroup" aria-labelledby="jaali-colour" className="flex gap-5">
              {JAALI_COLOUR_IDS.map((id) => (
                <Swatch key={id} colour={JAALI_COLOURS[id].swatch} label={JAALI_COLOURS[id].label} isSelected={colour === id} onSelect={() => update({ colour: id })} showLabel />
              ))}
            </div>
            <p className="text-sm text-muted">Drop 001 is {JAALI_COLOURS[DEFAULT_JAALI_COLOUR].label}. Pick another and we&apos;ll count it for a later drop.</p>
          </section>

          <section id={WAITLIST_SECTION_ID} aria-label={canBuy ? 'Buy' : 'Waitlist'} className="scroll-mt-32 border-t border-line pt-5">
            {canBuy ? (
              <Button variant="primary" size="lg" onClick={handleAdd} className="w-full justify-between px-7">
                <span>Add to bag</span>
                <span className="tabular-nums">{formatInr(price)}</span>
              </Button>
            ) : (
              <WaitlistForm colour={colour} charms={charms} />
            )}
          </section>
        </div>
      </section>

      <PackIt model={{ kind: 'jaali', colour, charms }} />

      <section aria-labelledby="jaali-why" className="bg-paper/60 py-20">
        <div className="wrap flex flex-col gap-10">
          <h2 id="jaali-why" className="max-w-3xl headline text-display-md">
            Same bag. Many stories.
          </h2>
          <ul className="grid gap-x-10 gap-y-8 md:grid-cols-3">
            {DETAILS.map((detail) => (
              <li key={detail.id} className="flex flex-col gap-2 border-t-2 border-ink pt-4">
                <h3 className="font-display text-2xl leading-tight font-bold tracking-tight">{detail.title}</h3>
                <p className="leading-relaxed text-body">{detail.body}</p>
              </li>
            ))}
          </ul>
          <p className="text-sm text-muted">This is the design in 3D. Photos go up when the samples are made.</p>
        </div>
      </section>
    </>
  );
}
