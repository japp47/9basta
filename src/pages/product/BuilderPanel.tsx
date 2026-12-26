import type { ReactNode } from 'react';
import { toast } from 'sonner';
import { Gathri } from '@/components/brand/Gathri';
import { Button } from '@/components/ui/Button';
import { ButtonLink } from '@/components/ui/ButtonLink';
import { BRAND } from '@/constants/colours';
import { BAG_COLOURS, patchLook, PRICES } from '@/constants/catalog';
import { JAALI_NAME } from '@/constants/jaali';
import { CORE_22L_SLUG, WAITLIST_PATH } from '@/constants/routes';
import { useCart } from '@/features/cart/store';
import { toBuildParams } from '@/features/builder/buildParams';
import { AddonPicker } from '@/features/builder/components/AddonPicker';
import { ColourPicker } from '@/features/builder/components/ColourPicker';
import { NameField } from '@/features/builder/components/NameField';
import { PatchPicker } from '@/features/builder/components/PatchPicker';
import { buildTotal } from '@/features/builder/pricing';
import type { BuildConfigApi } from '@/features/builder/useBuildConfig';
import { ShareBuild } from '@/features/community/components/ShareBuild';
import { DropProgress } from '@/features/drop/DropProgress';
import { isOnSale } from '@/features/drop/isOnSale';
import { useCurrentDrop } from '@/features/drop/useCurrentDrop';
import { useGathriChat } from '@/features/gathri-chat/store';
import { formatInr } from '@/lib/format';

const PROMISES = ['Free repairs', '7-day returns on unpersonalised bags', 'Numbered 001–300', 'UPI, cards and COD'] as const;

function Step({ id, index, title, note, children }: { id: string; index: string; title: string; note: string; children: ReactNode }) {
  return (
    <section aria-labelledby={id} className="flex flex-col gap-3 border-t border-line py-5">
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <h2 id={id} className="text-sm font-semibold">
          <span className="mr-2 tabular-nums text-mitti">{index}</span>
          {title}
        </h2>
        <span className="text-xs text-muted">{note}</span>
      </div>
      {children}
    </section>
  );
}

export function BuilderPanel({ builder }: { builder: BuildConfigApi }) {
  const { config, setColour, setPatch, setName, toggleAddon } = builder;
  const { data: drop } = useCurrentDrop();
  const openChat = useGathriChat((state) => state.open);
  const addToCart = useCart((state) => state.add);
  const setCartOpen = useCart((state) => state.setOpen);
  const colour = BAG_COLOURS[config.colour];
  const total = buildTotal(config);
  const canBuy = isOnSale(drop, CORE_22L_SLUG);

  function handleAdd() {
    const detail = [colour.label, patchLook(config.patch).label, config.name && `“${config.name}”`].filter(Boolean).join(', ');
    addToCart({ id: `core-22l:${toBuildParams(config).toString()}`, title: 'Core 22L', detail, price: total, build: config });
    toast.success('Your Core 22L is in the bag.');
    setCartOpen(true);
  }

  return (
    <div className="flex flex-col lg:pt-8">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="text-sm font-semibold text-mitti">{canBuy && drop ? `Drop ${drop.number}. Yours will be No. ${drop.nextNumber}.` : 'No drop date yet. Design it, and the Klub can vote it in.'}</p>
        <button type="button" data-ground="bright" onClick={openChat} className="flex items-center gap-1.5 rounded-full bg-haldi text-ink py-1 pr-3 pl-1 text-xs font-semibold transition-transform hover:-translate-y-0.5">
          <span className="flex size-6 items-center justify-center rounded-full bg-paper">
            <Gathri size={16} color={BRAND.INK} bg={BRAND.PAPER} />
          </span>
          Ask Gathri about this bag
        </button>
      </div>
      <h1 className="mt-2 headline text-display-lg">Core 22L</h1>
      <p className="mt-1 flex items-baseline gap-3.5 text-lg text-body">
        in {colour.label}
        <span className="font-dev text-xl text-mitti" lang="hi">
          बस्ता
        </span>
      </p>
      <p className="mt-4 mb-1.5 flex flex-wrap items-baseline gap-3">
        <span className="tabular-nums text-3xl font-medium" aria-live="polite">
          {formatInr(total)}
        </span>
        <span className="text-sm text-muted">{canBuy ? 'incl. GST, free shipping, COD available' : 'planned price, incl. GST'}</span>
      </p>
      {canBuy && <DropProgress variant="compact" className="mb-4" />}

      <Step id="step-colour" index="01" title="Colour" note={colour.label}>
        <ColourPicker value={config.colour} onChange={setColour} labelledBy="step-colour" showLabels />
      </Step>
      <Step id="step-patch" index="02" title="City patch" note={`+${formatInr(PRICES.CITY_PATCH)}, velcro, swap any time`}>
        <PatchPicker value={config.patch} onChange={setPatch} labelledBy="step-patch" includePlain layout="grid" />
      </Step>
      <Step id="step-name" index="03" title="Naam patti, your name" note={`+${formatInr(PRICES.NAME_EMBROIDERY)}, embroidered on the pocket`}>
        <NameField value={config.name} onChange={setName} label="Name to embroider" showPreview />
      </Step>
      <Step id="step-addons" index="04" title="Add-ons" note="Clip inside, also sold on their own">
        <AddonPicker value={config.addons} onToggle={toggleAddon} />
      </Step>

      <div className="flex flex-col gap-3 pt-2">
        {canBuy ? (
          <>
            <Button variant="primary" size="lg" onClick={handleAdd} className="w-full justify-between px-7">
              <span>Add to bag</span>
              <span className="tabular-nums">{formatInr(total)}</span>
            </Button>
            <p className="flex items-center gap-2.5 rounded-md bg-chalk px-3.5 py-3 text-sm">
              <Gathri size={30} mood="happy" color="currentColor" bg="var(--color-chalk)" />
              Ships in two days. Klub members get their chapter tag free.
            </p>
            <ul className="flex flex-wrap gap-x-5 gap-y-1 text-xs text-body">
              {PROMISES.map((promise) => (
                <li key={promise}>✦ {promise}</li>
              ))}
            </ul>
          </>
        ) : (
          <div data-ground="bright" className="flex flex-col items-start gap-3 rounded-tile bg-haldi p-5 text-ink dark:bg-lamp">
            <p className="font-semibold">Want a bag sooner? Drop 001 is the {JAALI_NAME}.</p>
            <ButtonLink to={WAITLIST_PATH} variant="ink">
              Join the waitlist
            </ButtonLink>
          </div>
        )}
        <ShareBuild config={config} />
      </div>
    </div>
  );
}
