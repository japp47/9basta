import { Gathri } from '@/components/brand/Gathri';
import { BRAND } from '@/constants/colours';
import { useGathriChat } from './store';

/**
 * "Ask Gathri", always inside the page's own margin so it never covers a button or a price. That margin is 48px on a tablet or a
 * small laptop, so there it is a tab on the edge. It is round once there is room beside the page. A phone has no margin to spare:
 * there it is in the menu.
 */
export function GathriLauncher() {
  const { isOpen, open } = useGathriChat();
  if (isOpen) return null;

  return (
    <button
      type="button"
      onClick={open}
      aria-label="Ask Gathri"
      className="fixed right-0 bottom-6 z-50 flex h-14 w-11 items-center justify-center rounded-l-2xl bg-haldi shadow-stamp transition-transform hover:-translate-y-0.5 active:translate-y-0 max-md:hidden min-[1440px]:right-5 min-[1440px]:size-[68px] min-[1440px]:rounded-full"
    >
      <Gathri size={38} color={BRAND.INK} bg={BRAND.HALDI} blink className="h-[30px] w-auto min-[1440px]:h-[38px]" />
    </button>
  );
}
