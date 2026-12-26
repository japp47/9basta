import { useId, useState, type CSSProperties } from 'react';
import { Bag3D } from '@/features/bag3d/Bag3D';
import { VIEW_IDS, VIEW_LABEL, type ViewId } from '@/features/bag3d/constants';
import type { BagModelSpec } from '@/features/bag3d/model';
import { supportsWebGL } from '@/lib/supportsWebGL';
import { cn } from '@/lib/cn';
import { moveRadio } from '@/lib/moveRadio';

interface ProductStageProps {
  model: BagModelSpec;
  view: ViewId;
  onViewChange: (view: ViewId) => void;
  ground: string;
  /** Set huge and faint behind the bag. */
  watermark: string;
  watermarkLang?: string;
  tag: string;
  facts: ReadonlyArray<{ id: string; big: string; small: string }>;
}

/** The turning bag at the top of every product page, with its view buttons and three hard facts. */
export function ProductStage({ model, view, onViewChange, ground, watermark, watermarkLang, tag, facts }: ProductStageProps) {
  const viewLabel = useId();
  // The flat drawing has one side, so the turning controls would do nothing.
  const [canTurn] = useState(supportsWebGL);
  return (
    <div className="flex flex-col gap-3.5">
      <div className="relative isolate h-[460px] overflow-hidden rounded-stage bg-(--ground) transition-colors duration-500 sm:h-[600px] lg:h-[680px] dark:bg-night-raised" style={{ '--ground': ground } as CSSProperties}>
        <span lang={watermarkLang} className={cn('pointer-events-none absolute -top-10 -right-5 text-[200px] leading-none whitespace-nowrap text-ink opacity-[0.06] select-none sm:text-[300px]', watermarkLang ? 'top-0 font-dev' : 'font-display font-semibold tracking-tight')} aria-hidden="true">
          {watermark}
        </span>
        <div className="absolute inset-0 bg-dots dark:bg-none" aria-hidden="true" />
        {/* After lights out, one bulb behind the bag. */}
        <div className="absolute inset-0 hidden bg-[radial-gradient(58%_52%_at_50%_52%,rgb(255_190_40/.8),rgb(226_132_14/.26)_58%,transparent)] dark:block" aria-hidden="true" />
        <Bag3D className="absolute inset-0" mode="builder" view={view} model={model} fallbackSize={500} />
        <span className="pointer-events-none absolute top-5 left-5 flex items-center gap-2 rounded-full bg-paper px-3 py-1.5 text-xs font-semibold">
          <span className="size-2 rounded-full bg-mitti" aria-hidden="true" />
          {tag}
        </span>
        {canTurn && <span className="pointer-events-none absolute right-5 bottom-5 rounded-full bg-ink px-3 py-1.5 text-xs font-semibold text-paper">Drag to turn</span>}
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className={cn('items-center gap-2', canTurn ? 'flex' : 'hidden')}>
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
                onClick={() => onViewChange(id)}
                onKeyDown={moveRadio}
                className={cn('h-10 rounded-full border-[1.5px] px-4 text-sm font-semibold transition-colors', view === id ? 'border-ink bg-ink text-paper' : 'border-line-strong hover:border-ink')}
              >
                {VIEW_LABEL[id]}
              </button>
            ))}
          </div>
        </div>
        <ul className="flex gap-2.5">
          {facts.map((fact) => (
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
