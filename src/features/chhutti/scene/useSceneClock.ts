import { useCallback, useState } from 'react';

/** Phones pack so many pixels that nobody sees the difference past 1.5. A device that cannot keep up drops to LIGHT for good. */
const PIXEL_RATIO = { SHARP: [1, 2], PHONE: [1, 1.5], LIGHT: 1.25 } as const;
const PHONE_QUERY = '(max-width: 640px)';

interface SceneClock {
  frameloop: 'always' | 'demand' | 'never';
  dpr: number | [number, number];
  onWarm: () => void;
  onStruggle: () => void;
}

/** When a scene may draw, and how sharply: nothing before its shaders are ready, nothing off screen. */
export function useSceneClock({ isActive, ambient }: { isActive: boolean; ambient: boolean }): SceneClock {
  const [isWarm, setIsWarm] = useState(false);
  const [isLight, setIsLight] = useState(false);
  const [sharp] = useState(() => (window.matchMedia(PHONE_QUERY).matches ? PIXEL_RATIO.PHONE : PIXEL_RATIO.SHARP));
  const onWarm = useCallback(() => setIsWarm(true), []);
  const onStruggle = useCallback(() => setIsLight(true), []);
  const mode = ambient ? 'always' : 'demand';
  return { frameloop: isWarm && isActive ? mode : 'never', dpr: isLight ? PIXEL_RATIO.LIGHT : [...sharp], onWarm, onStruggle };
}
