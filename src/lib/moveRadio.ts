import type { KeyboardEvent } from 'react';

const STEPS: Partial<Record<string, number>> = { ArrowLeft: -1, ArrowUp: -1, ArrowRight: 1, ArrowDown: 1 };

/** `onKeyDown` for a button with role="radio": arrow keys move to the next choice in its group and pick it, as native radios do. */
export function moveRadio(event: KeyboardEvent<HTMLElement>): void {
  const step = STEPS[event.key];
  if (step === undefined) return;
  const group = event.currentTarget.closest('[role="radiogroup"]');
  if (!group) return;
  event.preventDefault();
  const radios = [...group.querySelectorAll<HTMLElement>('[role="radio"]')];
  const next = radios[(radios.indexOf(event.currentTarget) + step + radios.length) % radios.length];
  next?.focus();
  next?.click();
}
