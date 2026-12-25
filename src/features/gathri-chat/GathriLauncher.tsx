import { Gathri } from '@/components/brand/Gathri';
import { BRAND } from '@/constants/colours';
import { PAGE_SCRIPTS } from './content';
import { useGathriChat } from './store';
import { useChatPage } from './useChatPage';

/** Floating "Ask Gathri" button, with a one-time nudge that can be dismissed. */
export function GathriLauncher() {
  const { isOpen, isNudgeDismissed, open, dismissNudge } = useGathriChat();
  const script = PAGE_SCRIPTS[useChatPage()];
  if (isOpen) return null;

  return (
    <div className="fixed right-4 bottom-4 z-50 flex flex-col items-end gap-3 sm:right-7 sm:bottom-7">
      {!isNudgeDismissed && (
        <div className="relative hidden max-w-[260px] rounded-[16px_16px_4px_16px] bg-paper px-4 py-3 shadow-stamp sm:block">
          <p className="pr-5 text-[15px] font-semibold">{script.nudgeTitle}</p>
          <p className="text-sm text-body">{script.nudgeBody}</p>
          <button type="button" onClick={dismissNudge} className="absolute top-1.5 right-1.5 flex size-7 items-center justify-center rounded-full hover:bg-chalk" aria-label="Dismiss">
            <span aria-hidden="true">×</span>
          </button>
        </div>
      )}
      <button
        type="button"
        onClick={open}
        aria-label="Ask Gathri"
        className="flex size-14 items-center justify-center rounded-full bg-haldi shadow-stamp transition-transform hover:-translate-y-0.5 active:translate-y-0 sm:size-[72px]"
      >
        <Gathri size={40} color={BRAND.INK} bg={BRAND.HALDI} blink />
      </button>
    </div>
  );
}
