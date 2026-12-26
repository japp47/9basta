import { cn } from '@/lib/cn';

export const BUTTON_VARIANTS = {
  primary: 'bg-mitti text-paper hover:shadow-lift',
  ink: 'bg-action text-on-action hover:shadow-[0_6px_0_var(--color-action-lift)]',
  haldi: 'bg-haldi text-ink hover:shadow-lift',
  outline: 'border-[1.5px] border-ink text-ink bg-transparent hover:shadow-lift hover:bg-paper',
  ghost: 'text-ink hover:bg-ink/5',
} as const;

export const BUTTON_SIZES = {
  sm: 'h-10 px-4 text-sm',
  md: 'h-[52px] px-6 text-[15px]',
  lg: 'h-[60px] px-7 text-base',
} as const;

export type ButtonVariant = keyof typeof BUTTON_VARIANTS;
export type ButtonSize = keyof typeof BUTTON_SIZES;

/** One button look for the whole site: lifts with a hard ink shadow on hover, presses flat on click. */
export function buttonClasses(variant: ButtonVariant = 'primary', size: ButtonSize = 'md', className?: string): string {
  return cn(
    'inline-flex select-none items-center justify-center gap-2.5 rounded-full font-semibold whitespace-nowrap no-underline',
    'transition-[transform,box-shadow,background-color] duration-200 ease-(--ease-soft)',
    'hover:-translate-y-0.5 active:translate-y-0 active:shadow-none',
    'disabled:pointer-events-none disabled:opacity-50',
    BUTTON_VARIANTS[variant],
    BUTTON_SIZES[size],
    className,
  );
}
