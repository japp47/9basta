import { useRef } from 'react';
import { usePointerLight } from '@/hooks/usePointerLight';

/** The same yellow light, faint, on the plain black parts of the page. It sits behind everything and shows up with the mouse. */
export function Glow() {
  const lamp = useRef<HTMLDivElement>(null);
  usePointerLight(lamp);
  return (
    <div aria-hidden="true" className="pointer-events-none absolute inset-0 z-0">
      {/* Sticks to the screen, but ends with the page, so it never lights the footer. */}
      <div className="sticky top-0 h-svh overflow-hidden">
        <div
          ref={lamp}
          className="absolute top-[calc(50%-450px)] left-[calc(50%-450px)] size-[900px] opacity-0 transition-opacity duration-700 will-change-transform [transform:translate3d(var(--x,0px),var(--y,0px),0)] bg-[radial-gradient(circle_closest-side,rgb(255_197_46/.15),rgb(255_197_46/.055)_42%,transparent)] data-lit:opacity-100"
        />
      </div>
    </div>
  );
}
