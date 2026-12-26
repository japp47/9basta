import { cn } from '@/lib/cn';
import { moveRadio } from '@/lib/moveRadio';

interface SwatchProps {
  colour: string;
  label: string;
  isSelected: boolean;
  onSelect: () => void;
  size?: 'sm' | 'md';
  showLabel?: boolean;
}

const SIZE = { sm: 'size-[30px]', md: 'size-11' } as const;

/** A colour choice. A radio in a radiogroup, so arrow keys and screen readers work. */
export function Swatch({ colour, label, isSelected, onSelect, size = 'md', showLabel = false }: SwatchProps) {
  return (
    <button
      type="button"
      role="radio"
      aria-checked={isSelected}
      aria-label={showLabel ? undefined : label}
      onClick={onSelect}
      onKeyDown={moveRadio}
      className="group flex flex-col items-center gap-1.5 text-xs"
    >
      <span
        className={cn(
          SIZE[size],
          'block rounded-full transition-shadow duration-150',
          isSelected ? 'shadow-[0_0_0_3px_var(--color-paper),0_0_0_5px_var(--color-ink)]' : 'shadow-[inset_0_0_0_1px_rgb(0_0_0/0.12)] dark:shadow-[inset_0_0_0_1.5px_rgb(255_255_255/0.35)] group-hover:shadow-[0_0_0_2px_var(--color-paper),0_0_0_3.5px_var(--color-line-strong)]',
        )}
        style={{ background: colour }}
        aria-hidden="true"
      />
      {showLabel && <span className={cn(isSelected && 'font-semibold')}>{label}</span>}
    </button>
  );
}
