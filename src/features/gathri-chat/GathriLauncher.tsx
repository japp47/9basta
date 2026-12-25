import { Gathri } from '@/components/brand/Gathri';
import { BRAND } from '@/constants/colours';
import { useGathriChat } from './store';

/** Floating "Ask Gathri" button. Small until there is a margin beside the page for it to sit in. */
export function GathriLauncher() {
  const { isOpen, open } = useGathriChat();
  if (isOpen) return null;

  return (
    <button
      type="button"
      onClick={open}
      aria-label="Ask Gathri"
      className="fixed right-4 bottom-4 z-50 flex size-14 items-center justify-center rounded-full bg-haldi shadow-stamp transition-transform hover:-translate-y-0.5 active:translate-y-0 xl:right-5 xl:bottom-6 xl:size-[68px]"
    >
      <Gathri size={38} color={BRAND.INK} bg={BRAND.HALDI} blink />
    </button>
  );
}
