import { lazy, Suspense, useRef, useState, type PointerEvent } from 'react';
import { Gathri } from '@/components/brand/Gathri';
import { ErrorBoundary } from '@/components/feedback/ErrorBoundary';
import { useAmbientMotion } from '@/hooks/useMotionPreference';
import { useHasBeenNear, useInView } from '@/hooks/useInView';
import { supportsWebGL } from '@/lib/supportsWebGL';
import { BAND_THREADS } from '../colours';
import type { Bell } from '../scene/bell';
import { Turn } from '../scene/turn';

const WristScene = lazy(() => import('../scene/WristScene'));

/** The band on a wrist. Drag to turn it. After signing, the hand goes up. */
export function BandPreview({ bell, isPresent }: { bell: Bell; isPresent: boolean }) {
  const stage = useRef<HTMLDivElement>(null);
  const [turn] = useState(() => new Turn());
  const ambient = useAmbientMotion();
  const isInView = useInView(stage, '0px');
  const hasBeenNear = useHasBeenNear(stage, '100% 0px');
  const [canRender3D] = useState(supportsWebGL);

  function handlePointerDown(event: PointerEvent<HTMLDivElement>) {
    turn.grab(event.clientX);
    event.currentTarget.setPointerCapture(event.pointerId);
  }

  const flat = (
    <div className="flex size-full items-center">
      <div className="flex h-28 w-full items-center justify-center border-y border-night-line" style={{ backgroundColor: BAND_THREADS.ground }}>
        <Gathri size={76} color={BAND_THREADS.type} bg={BAND_THREADS.ground} />
      </div>
    </div>
  );

  return (
    <div
      ref={stage}
      role="img"
      aria-label="A raised hand wearing the Chhutti band: black woven ribbon with the 9Basta logo in yellow"
      className="relative size-full cursor-grab touch-pan-y active:cursor-grabbing mask-[linear-gradient(transparent,black_8%,black_80%,transparent)] lg:mask-[linear-gradient(black_78%,transparent)]"
      onPointerDown={handlePointerDown}
      onPointerMove={(event) => turn.drag(event.clientX, event.currentTarget.clientWidth)}
      onPointerUp={() => turn.release()}
      onPointerCancel={() => turn.release()}
    >
      {!canRender3D && flat}
      {canRender3D && hasBeenNear && (
        <ErrorBoundary fallback={flat} name="chhutti-band">
          <Suspense fallback={null}>
            <WristScene bell={bell} turn={turn} isPresent={isPresent} ambient={ambient} isActive={isInView} />
          </Suspense>
        </ErrorBoundary>
      )}
    </div>
  );
}
