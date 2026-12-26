import { ADDON_IDS, ADDONS, type AddonId } from '@/constants/catalog';
import { cn } from '@/lib/cn';
import { formatInr } from '@/lib/format';

interface AddonPickerProps {
  value: readonly AddonId[];
  onToggle: (addon: AddonId) => void;
}

export function AddonPicker({ value, onToggle }: AddonPickerProps) {
  return (
    <div className="grid gap-2.5 sm:grid-cols-2">
      {ADDON_IDS.map((id) => {
        const addon = ADDONS[id];
        const isOn = value.includes(id);
        return (
          <button
            key={id}
            type="button"
            role="checkbox"
            aria-checked={isOn}
            onClick={() => onToggle(id)}
            className={cn(
              'flex items-center gap-3.5 rounded-[14px] border-[1.5px] px-3.5 py-3 text-left transition-[border-color,background-color,transform] hover:-translate-y-px',
              isOn ? 'border-ink bg-chalk' : 'border-line-strong bg-paper hover:border-ink',
            )}
          >
            <span className="h-[34px] w-[46px] shrink-0 rounded-[10px] dark:ring-1 dark:ring-line-strong" style={{ background: addon.swatch }} aria-hidden="true" />
            <span className="flex flex-1 flex-col gap-0.5">
              <span className="text-[15px] font-semibold">{addon.label}</span>
              <span className="text-xs text-muted">{addon.description}</span>
            </span>
            <span className="tabular-nums text-[13px]">
              {isOn && <span aria-hidden="true">✓ </span>}+{formatInr(addon.price)}
            </span>
          </button>
        );
      })}
    </div>
  );
}
