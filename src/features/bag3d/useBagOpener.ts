import { useCallback, useState, type RefObject } from 'react';
import { useHoldKey } from '@/hooks/useHoldKey';
import { useAmbientMotion } from '@/hooks/useMotionPreference';
import { supportsWebGL } from '@/lib/supportsWebGL';
import { Opener, type OpenState } from './opener';
import { wakeSound } from './sound';

const SHUT: OpenState = { phase: 'shut', bagful: 0 };

export interface BagOpener {
  /** Missing when the 3D bag cannot be drawn. */
  opener: Opener | undefined;
  key: ReturnType<typeof useHoldKey>;
  state: OpenState;
}

/** Everything a page needs to let its bag be held open: give `opener` to Bag3D and `key` to OpenKey. */
export function useBagOpener(area: RefObject<HTMLElement | null>, bagfuls: number): BagOpener {
  const [canOpen] = useState(supportsWebGL);
  const isAnimated = useAmbientMotion();
  const [state, setState] = useState(SHUT);
  const [opener] = useState(() => new Opener(bagfuls, setState));
  const onHold = useCallback(() => {
    wakeSound();
    opener.hold();
  }, [opener]);
  const onRelease = useCallback(() => opener.release(), [opener]);
  const key = useHoldKey({ area, isSpaceOn: canOpen && isAnimated, onHold, onRelease });
  return { opener: canOpen ? opener : undefined, key, state };
}
