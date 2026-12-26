import { Charm } from '@/components/brand/Charm';
import { CHARM_IDS, CHARM_LABEL, toggleCharm, type CharmId } from '@/constants/jaali';
import { cn } from '@/lib/cn';

interface CharmPickerProps {
  value: readonly CharmId[];
  onChange: (charms: CharmId[]) => void;
  labelledBy: string;
  showLabels?: boolean;
  className?: string;
}

/** Presses charms into the Jaali. Up to three: a fourth takes the place of the first one picked. */
export function CharmPicker({ value, onChange, labelledBy, showLabels = false, className }: CharmPickerProps) {
  return (
    <div role="group" aria-labelledby={labelledBy} className={cn('flex gap-1 sm:gap-2', className)}>
      {CHARM_IDS.map((id) => {
        const isOn = value.includes(id);
        return (
          <button
            key={id}
            type="button"
            role="checkbox"
            aria-checked={isOn}
            aria-label={CHARM_LABEL[id]}
            onClick={() => onChange(toggleCharm(value, id))}
            className="group flex flex-col items-center gap-1.5 rounded-md text-xs"
          >
            <span
              data-ground="bright"
              className={cn(
                'flex size-10 items-center justify-center rounded-full border-[1.5px] bg-paper transition-[border-color,box-shadow,transform] duration-150 group-hover:-translate-y-0.5 group-active:translate-y-0 sm:size-12',
                isOn ? 'border-ink shadow-[0_3px_0_var(--color-ink)] dark:border-night dark:shadow-[0_0_0_3px_var(--color-lamp)]' : 'border-transparent',
              )}
            >
              <Charm id={id} size={28} />
            </span>
            {showLabels && (
              <span className={cn(isOn && 'font-semibold')} aria-hidden="true">
                {CHARM_LABEL[id]}
              </span>
            )}
          </button>
        );
      })}
    </div>
  );
}
