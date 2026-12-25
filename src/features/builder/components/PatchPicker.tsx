import { Gathri } from '@/components/brand/Gathri';
import { ToggleChip } from '@/components/ui/ToggleChip';
import { CITY_IDS, patchLook, type PatchId } from '@/constants/catalog';
import { cn } from '@/lib/cn';

interface PatchPickerProps {
  value: PatchId;
  onChange: (patch: PatchId) => void;
  labelledBy: string;
  includePlain?: boolean;
  layout?: 'wrap' | 'grid';
}

export function PatchPicker({ value, onChange, labelledBy, includePlain = false, layout = 'wrap' }: PatchPickerProps) {
  const options: PatchId[] = ['none', ...CITY_IDS, ...(includePlain ? (['plain'] as const) : [])];
  return (
    <div role="radiogroup" aria-labelledby={labelledBy} className={cn(layout === 'grid' ? 'grid grid-cols-2 gap-2 sm:grid-cols-4 lg:grid-cols-3 xl:grid-cols-4' : 'flex flex-wrap gap-2')}>
      {options.map((id) => {
        const look = patchLook(id);
        return (
          <ToggleChip key={id} role="radio" isSelected={value === id} onToggle={() => onChange(id)} className="pl-1.5">
            <span className="flex size-8 shrink-0 items-center justify-center rounded-full" style={{ background: look.patchBg }}>
              <Gathri size={22} color={look.patchFg} bg={look.patchBg} motif={look.city?.id ?? 'none'} />
            </span>
            {look.label}
          </ToggleChip>
        );
      })}
    </div>
  );
}
