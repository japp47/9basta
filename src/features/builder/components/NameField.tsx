import { useId } from 'react';
import { NAME_MAX_LENGTH } from '@/constants/catalog';

interface NameFieldProps {
  value: string;
  onChange: (name: string) => void;
  label: string;
  showPreview?: boolean;
}

/** Naam patti: the name embroidered on the pocket, previewed as the handwritten label. */
export function NameField({ value, onChange, label, showPreview = false }: NameFieldProps) {
  const id = useId();
  const hintId = `${id}-hint`;
  return (
    <div className="flex flex-col gap-2">
      <label htmlFor={id} className="sr-only">
        {label}
      </label>
      <div className="flex flex-col gap-3.5 sm:flex-row sm:items-stretch">
        <input
          id={id}
          value={value}
          onChange={(event) => onChange(event.target.value)}
          maxLength={NAME_MAX_LENGTH}
          placeholder="Type a name"
          autoComplete="off"
          spellCheck={false}
          aria-describedby={hintId}
          className="h-[52px] rounded-md sm:flex-1 border-[1.5px] border-ink bg-paper px-4 tabular-nums text-base outline-none focus-visible:shadow-[0_3px_0_var(--color-ink)]"
        />
        {showPreview && (
          <div data-ground="bright" className="flex w-full flex-col justify-center gap-0.5 rounded-md border-2 border-dashed border-ink px-3 py-2 text-ink sm:w-[220px] dark:bg-paper" aria-hidden="true">
            <span className="text-[11px] text-muted">
              <span className="font-dev text-xs" lang="hi">
                नाम
              </span>{' '}
              name label
            </span>
            <span className="min-h-[22px] text-xl leading-tight font-bold text-pen">{value || 'your name here'}</span>
          </div>
        )}
      </div>
      <p id={hintId} className="text-xs text-muted">
        Up to {NAME_MAX_LENGTH} letters or numbers. Personalised bags can't be returned, but they still get free repairs.
      </p>
    </div>
  );
}
