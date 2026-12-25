import type { ReactNode } from 'react';
import { cn } from '@/lib/cn';
import { moveRadio } from '@/lib/moveRadio';

interface ToggleChipProps {
  isSelected: boolean;
  onToggle: () => void;
  children: ReactNode;
  /** 'radio' inside a radiogroup (one choice), 'checkbox' for multi-select filters. */
  role?: 'radio' | 'checkbox';
  className?: string;
}

export function ToggleChip({ isSelected, onToggle, children, role = 'checkbox', className }: ToggleChipProps) {
  return (
    <button
      type="button"
      role={role}
      aria-checked={isSelected}
      onClick={onToggle}
      onKeyDown={role === 'radio' ? moveRadio : undefined}
      className={cn(
        'inline-flex h-11 items-center gap-2 rounded-full border-[1.5px] bg-paper px-3.5 text-sm transition-[border-color,box-shadow,transform] duration-150',
        'hover:-translate-y-px active:translate-y-0',
        isSelected ? 'border-ink shadow-[0_3px_0_var(--color-ink)]' : 'border-line-strong hover:border-ink',
        className,
      )}
    >
      {children}
    </button>
  );
}
