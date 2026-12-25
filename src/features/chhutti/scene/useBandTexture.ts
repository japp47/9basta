import { useCallback } from 'react';
import type { CanvasTexture } from 'three';
import { useWovenTexture } from './useWovenTexture';
import { loadMark, paintWristband } from './wovenTexture';

interface BandSheet {
  WIDTH: number;
  HEIGHT: number;
  /** Pixels per thread. */
  THREAD_PX: number;
}

/** The black band with the yellow logo, woven at the size asked for. */
export function useBandTexture({ WIDTH, HEIGHT, THREAD_PX }: BandSheet): CanvasTexture {
  const prepare = useCallback(async () => {
    const logo = await loadMark();
    return (target: HTMLCanvasElement) => paintWristband(target, THREAD_PX, logo);
  }, [THREAD_PX]);
  return useWovenTexture(WIDTH, HEIGHT, prepare);
}
