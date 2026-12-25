import { useState } from 'react';
import { Gathri } from '@/components/brand/Gathri';
import { Button } from '@/components/ui/Button';
import { ButtonLink } from '@/components/ui/ButtonLink';
import { BRAND } from '@/constants/colours';
import { PRICES, type BagColourId, type PatchId } from '@/constants/catalog';
import { CORE_22L_SLUG, productPath } from '@/constants/routes';
import { toBuildParams } from '@/features/builder/buildParams';
import { ColourPicker } from '@/features/builder/components/ColourPicker';
import { NameField } from '@/features/builder/components/NameField';
import { PatchPicker } from '@/features/builder/components/PatchPicker';
import { buildTotal } from '@/features/builder/pricing';
import { cleanEmbroidery } from '@/features/builder/schemas';
import { formatInr } from '@/lib/format';
import { NameStage } from './NameStage';
import { GATHRI_PICKS } from './stageLook';

export function MakeItYoursTeaser() {
  const [colour, setColour] = useState<BagColourId>('ink');
  const [patch, setPatch] = useState<PatchId>('none');
  const [name, setName] = useState('');
  const [pickCount, setPickCount] = useState(0);
  const config = { colour, patch, name, addons: [] };
  const builderHref = `${productPath(CORE_22L_SLUG)}?${toBuildParams(config).toString()}`;
  const lastPick = pickCount > 0 ? GATHRI_PICKS[(pickCount - 1) % GATHRI_PICKS.length] : undefined;

  function letGathriPick() {
    const pick = GATHRI_PICKS[pickCount % GATHRI_PICKS.length];
    if (!pick) return;
    setColour(pick.colour);
    setPatch(pick.patch);
    setPickCount(pickCount + 1);
  }

  return (
    <section aria-labelledby="make-title" className="wrap py-20 lg:py-28">
      {/* Phones read heading, bag, controls; wide screens keep the bag beside both. */}
      <div className="grid gap-8 lg:grid-cols-[1.15fr_1fr] lg:gap-x-14">
        <div className="flex flex-col gap-4 lg:col-start-2 lg:row-start-1">
          <h2 id="make-title" className="headline text-[clamp(2.5rem,1.2rem+3.4vw,4.5rem)]">
            Your name. <br />
            Your city. <br />
            Your bag.
          </h2>
          <p className="max-w-[44ch] text-lg leading-normal text-body">The Core 22L has no drop date yet. Design yours, post it, and the Klub can vote it in.</p>
        </div>

        <NameStage colour={colour} patch={patch} name={name} className="h-[460px] sm:h-[600px] lg:col-start-1 lg:row-span-2 lg:row-start-1 lg:h-auto lg:min-h-[720px]" />

        <div className="flex flex-col gap-6 lg:col-start-2 lg:row-start-2">
          <div className="flex flex-col gap-2.5">
            <h3 className="text-sm font-semibold">
              Name, embroidered <span className="font-normal text-muted">+{formatInr(PRICES.NAME_EMBROIDERY)}</span>
            </h3>
            <NameField value={name} onChange={(value) => setName(cleanEmbroidery(value))} label="Name to embroider" />
          </div>
          <div className="flex flex-col gap-2.5">
            <h3 id="teaser-colour" className="text-sm font-semibold">
              Colour
            </h3>
            <ColourPicker value={colour} onChange={setColour} labelledBy="teaser-colour" />
          </div>
          <div className="flex flex-col gap-2.5">
            <h3 id="teaser-patch" className="text-sm font-semibold">
              City patch <span className="font-normal text-muted">+{formatInr(PRICES.CITY_PATCH)}</span>
            </h3>
            <PatchPicker value={patch} onChange={setPatch} labelledBy="teaser-patch" />
          </div>
          <div className="flex min-h-14 items-center gap-3">
            <Gathri size={38} mood={lastPick ? 'happy' : 'calm'} color={BRAND.INK} bg={BRAND.CHALK} />
            <p role="status" className="flex-1 text-sm leading-snug text-body">
              {lastPick ? lastPick.why : 'Not sure? Gathri has opinions.'}
            </p>
            <Button variant="outline" size="sm" onClick={letGathriPick}>
              {lastPick ? 'Pick again' : 'Let Gathri pick'}
            </Button>
          </div>
          <div className="flex flex-wrap items-center gap-x-5 gap-y-3">
            <ButtonLink to={builderHref} variant="ink">
              Continue in the builder
            </ButtonLink>
            <span className="text-base font-semibold tabular-nums">{formatInr(buildTotal(config))}</span>
          </div>
        </div>
      </div>
    </section>
  );
}
