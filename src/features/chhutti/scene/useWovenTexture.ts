import { useThree } from '@react-three/fiber';
import { useEffect, useState } from 'react';
import type { CanvasTexture } from 'three';
import { logger } from '@/lib/logger';
import { createTexture } from './wovenTexture';

let lastTurn: Promise<unknown> = Promise.resolve();
/** One band at a time, each in its own task, so weaving never holds up a scroll or a key press. */
function takeTurn(): Promise<void> {
  const turn = lastTurn.then(() => new Promise<void>((resolve) => window.setTimeout(resolve)));
  lastTurn = turn;
  return turn;
}

/**
 * A canvas texture that repaints when `prepare` changes. `prepare` loads what it needs first and returns
 * a painter, so a slow, outdated request never draws over a newer one.
 */
export function useWovenTexture(width: number, height: number, prepare: () => Promise<(target: HTMLCanvasElement) => void>): CanvasTexture {
  const invalidate = useThree((state) => state.invalidate);
  const [sheet] = useState(() => createTexture(width, height));

  useEffect(() => {
    let isCurrent = true;
    prepare()
      .then(async (paint) => {
        await takeTurn();
        if (!isCurrent) return;
        paint(sheet.element);
        sheet.texture.needsUpdate = true;
        invalidate();
      })
      .catch((error: unknown) => logger.error('[chhutti] texture failed', { error }));
    return () => {
      isCurrent = false;
    };
  }, [prepare, sheet, invalidate]);

  useEffect(() => () => sheet.texture.dispose(), [sheet]);
  return sheet.texture;
}
