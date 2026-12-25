import { useId, type InputHTMLAttributes } from 'react';
import { cn } from '@/lib/cn';

interface FieldProps extends Omit<InputHTMLAttributes<HTMLInputElement>, 'id'> {
  label: string;
  /** Visually hide the label (it is still read out). */
  hideLabel?: boolean;
  hint?: string;
  error?: string;
  inputClassName?: string;
}

/** Labelled text input. Errors are tied to the input and announced. */
export function Field({ label, hideLabel = false, hint, error, className, inputClassName, ...rest }: FieldProps) {
  const id = useId();
  const hintId = `${id}-hint`;
  const errorId = `${id}-error`;
  const describedBy = [hint ? hintId : null, error ? errorId : null].filter(Boolean).join(' ') || undefined;

  return (
    <div className={cn('flex flex-col gap-1.5', className)}>
      <label htmlFor={id} className={cn('text-sm font-semibold', hideLabel && 'sr-only')}>
        {label}
      </label>
      <input
        id={id}
        aria-invalid={error ? true : undefined}
        aria-describedby={describedBy}
        className={cn(
          'h-[52px] rounded-md border-[1.5px] border-ink bg-paper px-4 text-base outline-none transition-shadow placeholder:text-muted',
          'focus-visible:shadow-[0_3px_0_var(--color-ink)] focus-visible:outline-none',
          error && 'border-mitti',
          inputClassName,
        )}
        {...rest}
      />
      {hint && !error && (
        <p id={hintId} className="text-xs text-muted">
          {hint}
        </p>
      )}
      {error && (
        <p id={errorId} role="alert" className="text-sm font-medium text-mitti">
          {error}
        </p>
      )}
    </div>
  );
}
