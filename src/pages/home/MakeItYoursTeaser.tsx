import { useState } from 'react';
import { BagIllustration } from '@/components/brand/BagIllustration';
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

const WEEK_MAX = 120;
/** Gathri's scripted pick for "tell me your week". */
const GATHRI_PICK = { colour: 'neem', patch: 'knp' } as const satisfies { colour: BagColourId; patch: PatchId };

export function MakeItYoursTeaser() {
  const [colour, setColour] = useState<BagColourId>('ink');
  const [patch, setPatch] = useState<PatchId>('none');
  const [name, setName] = useState('');
  const [week, setWeek] = useState('');
  const [hasPicked, setHasPicked] = useState(false);
  const config = { colour, patch, name, addons: [] };
  const builderHref = `${productPath(CORE_22L_SLUG)}?${toBuildParams(config).toString()}`;

  function pickForMe() {
    setColour(GATHRI_PICK.colour);
    setPatch(GATHRI_PICK.patch);
    setHasPicked(true);
  }

  return (
    <section aria-labelledby="make-title" className="py-20">
      {/* Mobile reads heading, preview, controls; desktop keeps the preview beside both. */}
      <div className="wrap grid gap-7 lg:grid-cols-2 lg:gap-x-14">
        <div className="flex flex-col gap-3 lg:col-start-2 lg:row-start-1 lg:self-end">
          <h2 id="make-title" className="font-display text-display-lg font-bold">
            Naam tera. Shehar tera. Basta tera.
          </h2>
          <p className="max-w-[520px] text-lg text-body">The Core 22L has no drop date yet. Design yours, post it, and the Klub can vote it in.</p>
        </div>

        <div className="relative flex h-[440px] items-center justify-center overflow-hidden rounded-stage border-[3px] border-ink bg-ruled shadow-stamp-lg lg:col-start-1 lg:row-span-2 lg:row-start-1 lg:h-[560px] lg:self-center">
          <BagIllustration size={420} colour={colour} patch={patch} name={name} showTag className="relative max-sm:scale-90" label="Live preview of your Core 22L" />
        </div>

        <div className="flex flex-col gap-7 lg:col-start-2 lg:row-start-2 lg:self-start">
          <div className="flex flex-col gap-2.5 rounded-card border-[1.5px] border-dashed border-ink bg-paper p-4">
            <label htmlFor="week" className="flex items-center gap-2.5 text-[15px] font-semibold">
              <Gathri size={34} mood={hasPicked ? 'happy' : 'calm'} color={BRAND.INK} bg={BRAND.PAPER} />
              Not sure? Tell Gathri your week.
            </label>
            <div className="flex flex-col gap-2 sm:flex-row">
              <input
                id="week"
                value={week}
                maxLength={WEEK_MAX}
                onChange={(event) => setWeek(event.target.value)}
                placeholder="College, gym, trips home to Kanpur…"
                className="h-[46px] rounded-full sm:flex-1 border-[1.5px] border-line-strong px-4 text-[15px] outline-none focus-visible:border-ink"
              />
              <Button variant="ink" size="sm" className="h-[46px]" onClick={pickForMe}>
                Pick for me
              </Button>
            </div>
            {hasPicked && (
              <p role="status" className="text-sm leading-relaxed text-body">
                <strong className="text-ink">Gathri picked:</strong> Neem, because it hides daily dust, and the Kanpur patch, for home. Change anything below.
              </p>
            )}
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
          <div className="flex flex-col gap-2.5">
            <h3 className="text-sm font-semibold">
              Name, embroidered <span className="font-normal text-muted">+{formatInr(PRICES.NAME_EMBROIDERY)}</span>
            </h3>
            <NameField value={name} onChange={(value) => setName(cleanEmbroidery(value))} label="Name to embroider" />
          </div>
          <div className="flex flex-wrap items-center gap-5">
            <ButtonLink to={builderHref} variant="ink">
              Continue in the builder
            </ButtonLink>
            <span className="tabular-nums text-sm">{formatInr(buildTotal(config))}</span>
          </div>
        </div>
      </div>
    </section>
  );
}
