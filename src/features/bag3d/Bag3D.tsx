import { lazy, Suspense, useEffect, useId, useRef, useState, type KeyboardEvent, type PointerEvent, type ReactNode } from 'react';
import { BagIllustration } from '@/components/brand/BagIllustration';
import { ErrorBoundary } from '@/components/feedback/ErrorBoundary';
import type { BagColourId, PatchId } from '@/constants/catalog';
import { useAmbientMotion } from '@/hooks/useMotionPreference';
import { useInView } from '@/hooks/useInView';
import { cn } from '@/lib/cn';
import { MOTION, VIEW_YAW, type ViewId } from './constants';
import { describeBag } from './describeBag';
import { supportsWebGL } from './supportsWebGL';
import { toDegrees, Turntable } from './turntable';

const BagScene = lazy(() => import('./BagScene'));
const FULL_TURN_DEGREES = 359;
const KEY_STEPS: Partial<Record<string, number>> = { ArrowLeft: -MOTION.KEY_STEP, ArrowDown: -MOTION.KEY_STEP, ArrowRight: MOTION.KEY_STEP, ArrowUp: MOTION.KEY_STEP };

export interface Bag3DProps {
  colour: BagColourId;
  patch: PatchId;
  name?: string;
  showTag?: boolean;
  mode: 'hero' | 'builder';
  /** Builder: the preset to turn to. */
  view?: ViewId;
  /** Size of the flat illustration shown while 3D loads, or when WebGL is unavailable. */
  fallbackSize: number;
  className?: string;
  children?: ReactNode;
}

function facingText(degrees: number): string {
  if (degrees < 45 || degrees >= 315) return 'facing front';
  if (degrees < 135) return 'facing right side';
  if (degrees < 225) return 'facing back';
  return 'facing left side';
}

/**
 * The 3D bag. A slider for screen readers and keyboards (arrow keys turn it), drag for pointers.
 * Falls back to the flat illustration when WebGL is missing or the scene fails, and stops rendering off screen.
 */
export function Bag3D({ colour, patch, name = '', showTag = true, mode, view = 'front', fallbackSize, className, children }: Bag3DProps) {
  const descriptionId = useId();
  const wrapper = useRef<HTMLDivElement>(null);
  const [turntable] = useState(() => new Turntable(view, mode === 'hero'));
  const drag = useRef<{ x: number; pointerId: number } | null>(null);
  const [degrees, setDegrees] = useState(() => toDegrees(turntable.target));
  const isInView = useInView(wrapper);
  const ambient = useAmbientMotion();
  const [canRender3D] = useState(supportsWebGL);

  const [lastView, setLastView] = useState(view);
  if (view !== lastView) {
    setLastView(view);
    setDegrees(toDegrees(VIEW_YAW[view]));
  }
  useEffect(() => turntable.turnTo(view), [turntable, view]);

  const fallback = <BagIllustration size={fallbackSize} colour={colour} patch={patch} name={name} showTag={showTag} />;

  if (!canRender3D) {
    return (
      <div className={cn('relative', className)}>
        <div className="flex size-full items-center justify-center" role="img" aria-label={describeBag(colour, patch, name)}>
          {fallback}
        </div>
        {children}
      </div>
    );
  }

  function handlePointerDown(event: PointerEvent<HTMLDivElement>) {
    drag.current = { x: event.clientX, pointerId: event.pointerId };
    turntable.startDrag();
    event.currentTarget.setPointerCapture(event.pointerId);
  }

  function handlePointerMove(event: PointerEvent<HTMLDivElement>) {
    if (drag.current?.pointerId !== event.pointerId) return;
    turntable.dragBy(event.clientX - drag.current.x, event.currentTarget.clientWidth);
    drag.current.x = event.clientX;
  }

  function handlePointerUp(event: PointerEvent<HTMLDivElement>) {
    if (!drag.current) return;
    drag.current = null;
    if (event.currentTarget.hasPointerCapture(event.pointerId)) event.currentTarget.releasePointerCapture(event.pointerId);
    turntable.endDrag(mode === 'hero' ? 'front' : undefined);
    setDegrees(toDegrees(turntable.target));
  }

  function handleKeyDown(event: KeyboardEvent<HTMLDivElement>) {
    const step = KEY_STEPS[event.key];
    if (step === undefined) return;
    event.preventDefault();
    turntable.turnBy(step);
    setDegrees(toDegrees(turntable.target));
  }

  return (
    <div className={cn('relative', className)}>
      <p id={descriptionId} className="sr-only">
        {describeBag(colour, patch, name)}.
      </p>
      <div
        ref={wrapper}
        role="slider"
        tabIndex={0}
        aria-label="Turn the bag"
        aria-describedby={descriptionId}
        aria-valuemin={0}
        aria-valuemax={FULL_TURN_DEGREES}
        aria-valuenow={degrees}
        aria-valuetext={`${degrees} degrees, ${facingText(degrees)}`}
        className="absolute inset-0 cursor-grab touch-pan-y rounded-[inherit] outline-offset-[-6px] active:cursor-grabbing"
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        onPointerCancel={handlePointerUp}
        onKeyDown={handleKeyDown}
      >
        <ErrorBoundary fallback={<div className="flex size-full items-center justify-center">{fallback}</div>} name="bag-3d">
          <Suspense fallback={<div className="flex size-full items-center justify-center opacity-60">{fallback}</div>}>
            <BagScene colour={colour} patch={patch} name={name} showTag={showTag} turntable={turntable} mode={mode} ambient={ambient} isActive={isInView} />
          </Suspense>
        </ErrorBoundary>
      </div>
      {children}
    </div>
  );
}
