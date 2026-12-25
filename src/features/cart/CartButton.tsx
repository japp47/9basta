import { useDropStage } from '@/features/drop/useCurrentDrop';
import { cartCount, useCart } from './store';

/** Hidden while there is nothing to buy: an empty bag that can't be filled is a dead end. */
export function CartButton() {
  const stage = useDropStage();
  const count = useCart((state) => cartCount(state.lines));
  const setOpen = useCart((state) => state.setOpen);
  if (stage !== 'live' && count === 0) return null;
  const label = count === 1 ? 'Bag, 1 item' : `Bag, ${count} items`;
  return (
    <button type="button" onClick={() => setOpen(true)} className="relative flex size-11 items-center justify-center rounded-full text-ink transition-colors hover:bg-ink/5" aria-label={label}>
      <svg width="22" height="22" viewBox="0 0 22 22" aria-hidden="true">
        <path d="M4 8 H18 L17 20 H5 Z" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round" />
        <path d="M8 8 V6 Q8 2.5 11 2.5 Q14 2.5 14 6 V8" fill="none" stroke="currentColor" strokeWidth="1.8" />
      </svg>
      {count > 0 && (
        <span className="absolute top-1 right-0.5 flex size-4 items-center justify-center rounded-full bg-mitti tabular-nums text-[10px] text-paper" aria-hidden="true">
          {count}
        </span>
      )}
    </button>
  );
}
