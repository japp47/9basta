import { useId, useState } from 'react';
import { BAG_COLOURS, patchLook } from '@/constants/catalog';
import { Bag3D } from '@/features/bag3d/Bag3D';
import { VIEW_IDS, VIEW_LABEL, type ViewId } from '@/features/bag3d/constants';
import type { BuildConfig } from '@/features/builder/schemas';
import { cn } from '@/lib/cn';

const FACTS = [
  { id: 'laptop', big: '16"', small: 'Laptop sleeve' },
  { id: 'volume', big: '22L', small: '46 × 30 × 16 cm' },
  { id: 'shell', big: '600D', small: 'Water-resistant' },
] as const;

export function BuilderStage({ config }: { config: BuildConfig }) {
  const [view, setView] = useState<ViewId>('front');
  const viewLabel = useId();
  const colour = BAG_COLOURS[config.colour];
  const bigCode = patchLook(config.patch).city?.code ?? '9B';

  return (
    <div className="flex flex-col gap-3.5">
      <div className="relative h-[460px] overflow-hidden rounded-stage transition-colors duration-500 sm:h-[600px] lg:h-[680px]" style={{ background: colour.stage }}>
        <span className="pointer-events-none absolute -top-10 -right-5 font-display tracking-tight text-[200px] leading-none font-semibold text-ink opacity-[0.06] select-none sm:text-[300px]" aria-hidden="true">
          {bigCode}
        </span>
        <div className="absolute inset-0 bg-dots" aria-hidden="true" />
        <Bag3D className="absolute inset-0" mode="builder" view={view} colour={config.colour} patch={config.patch} name={config.name} fallbackSize={500} />
        <span className="pointer-events-none absolute top-5 left-5 flex items-center gap-2 rounded-full bg-paper px-3 py-1.5 text-xs font-semibold">
          <span className="size-2 rounded-full bg-mitti" aria-hidden="true" />
          Live preview
        </span>
        <span className="pointer-events-none absolute right-5 bottom-5 rounded-full bg-ink px-3 py-1.5 text-xs font-semibold text-paper">Drag to turn</span>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <span id={viewLabel} className="text-sm font-semibold">
            View
          </span>
          <div role="radiogroup" aria-labelledby={viewLabel} className="flex gap-1.5">
            {VIEW_IDS.map((id) => (
              <button
                key={id}
                type="button"
                role="radio"
                aria-checked={view === id}
                onClick={() => setView(id)}
                className={cn('h-10 rounded-full border-[1.5px] px-4 text-sm font-semibold transition-colors', view === id ? 'border-ink bg-ink text-paper' : 'border-line-strong hover:border-ink')}
              >
                {VIEW_LABEL[id]}
              </button>
            ))}
          </div>
        </div>
        <ul className="flex gap-2.5">
          {FACTS.map((fact) => (
            <li key={fact.id} className="flex flex-col items-center justify-center rounded-md bg-chalk px-3 py-2">
              <span className="font-display tracking-tight text-2xl leading-none font-semibold">{fact.big}</span>
              <span className="text-[11px] text-muted">{fact.small}</span>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
