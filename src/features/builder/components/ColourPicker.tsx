import { Swatch } from '@/components/ui/Swatch';
import { BAG_COLOURS, BUILDER_COLOUR_IDS, type BagColourId } from '@/constants/catalog';

interface ColourPickerProps {
  value: BagColourId;
  onChange: (colour: BagColourId) => void;
  showLabels?: boolean;
  labelledBy: string;
}

export function ColourPicker({ value, onChange, showLabels = false, labelledBy }: ColourPickerProps) {
  return (
    <div role="radiogroup" aria-labelledby={labelledBy} className="flex gap-4">
      {BUILDER_COLOUR_IDS.map((id) => {
        const colour = BAG_COLOURS[id];
        return <Swatch key={id} colour={colour.swatch} label={colour.label} isSelected={value === id} onSelect={() => onChange(id)} showLabel={showLabels} />;
      })}
    </div>
  );
}
