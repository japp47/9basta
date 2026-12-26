import { useEffect, useRef, useState, type CSSProperties, type RefObject } from 'react';
import { knock } from '@/features/bag3d/sound';
import type { Opener, OpenState } from '@/features/bag3d/opener';
import { damp, smoothstep } from '@/lib/maths';
import { whenIdle } from '@/lib/whenIdle';
import { BAGFULS } from '@/features/belongings/bagfuls';
import { Drift, sideOf, type View } from '@/features/belongings/drift';
import { PLACES } from '@/features/belongings/places';
import { THINGS } from '@/features/belongings/things';

/** Things leave one after another, from here on. */
const FIRST_OUT = 0.5;
const OUT_GAP = 0.085;
/** Where the bag opens, from the top of its box. */
const MOUTH = 0.36;
/** The bag comes closer on a wide screen, and makes room on a tall one. */
const ZOOM = { wide: 1.2, tall: 0.94 } as const;
/** The title starts this far down a wide screen. On a tall one it ends this far down the bag's box. */
const TITLE = { top: 0.05, bottom: 0.13 } as const;
const LOUDNESS = { left: 0.7, returned: 0.35 } as const;
const PITCH = { FROM: 0.94, STEP: 0.05 } as const;
const POINTER_FOLLOW = 3;
/** The picture creeps closer for as long as you hold it, per second, up to a limit. */
const CREEP = { speed: 0.012, most: 0.08 } as const;
const PHONE = '(max-aspect-ratio: 1/1)';

/** The bag's box, in the pixels of the layer everything hangs in. Measured each time the bag starts to open. */
function measure(layer: HTMLElement, bag: HTMLElement) {
  const frame = layer.getBoundingClientRect();
  const box = bag.getBoundingClientRect();
  const { width, height } = frame;
  const isWide = width > height;
  const zoom = isWide ? ZOOM.wide : ZOOM.tall;
  const middle = box.top - frame.top + box.height / 2;
  const view: View = { width, height, mouth: { x: 0, y: box.height * (MOUTH - 0.5) * zoom } };
  const titleTop = isWide ? height * TITLE.top : box.top - frame.top + box.height * TITLE.bottom;
  return { view, middle, zoom, titleTop, shift: frame.left + width / 2 - (box.left + box.width / 2) };
}

/** How many places have been fetched. The first waits for a quiet moment, and each next one until the one before it has been seen. */
function useFetched({ phase, bagful }: OpenState): number {
  const [fetched, setFetched] = useState(0);
  const wanted = phase === 'shut' ? 1 : bagful + 2;
  useEffect(() => {
    if (fetched < Math.min(wanted, BAGFULS.length)) return whenIdle(() => setFetched(wanted));
  }, [fetched, wanted]);
  return fetched;
}

interface HoldSceneProps {
  opener: Opener;
  state: OpenState;
  /** Gets --hold, 0 to 1, so the rest of the section can make way. */
  section: RefObject<HTMLElement | null>;
  /** The box the bag is drawn in. */
  bag: RefObject<HTMLElement | null>;
}

/**
 * What holding the spacebar brings: a real place, always in black and white, that comes up out of the dark and the grain, and real
 * things in full colour flying out of the bag. The bag's own render loop drives it, through the Opener, so all of it stays in step. Decoration only: OpenKey says
 * the same in words.
 */
export function HoldScene({ opener, state, section, bag }: HoldSceneProps) {
  const back = useRef<HTMLDivElement>(null);
  const front = useRef<HTMLDivElement>(null);
  const [drifts] = useState(() => BAGFULS.map(({ things }) => things.map((thing, index) => new Drift(thing, index))));
  const fetched = useFetched(state);

  useEffect(() => {
    const host = section.current;
    const behind = back.current;
    const layer = front.current;
    if (!host || !behind || !layer) return;
    let measured: ReturnType<typeof measure> | null = null;
    let time = 0;
    const mouse = { x: 0, y: 0 };
    const pointer = { x: 0, y: 0 };
    const onMove = (event: PointerEvent) => {
      if (event.pointerType === 'touch') return;
      mouse.x = (event.clientX / window.innerWidth) * 2 - 1;
      mouse.y = (event.clientY / window.innerHeight) * 2 - 1;
    };

    const stop = opener.follow(({ delta, isAnimated }) => {
      const { progress, bagful } = opener;
      if (progress === 0) {
        if (!measured) return;
        measured = null;
        time = 0;
        delete host.dataset.held;
        host.style.removeProperty('--hold');
        host.style.removeProperty('--fill');
        for (const element of layer.querySelectorAll<HTMLElement>('[data-thing]')) element.style.opacity = '0';
        drifts[bagful]?.forEach((drift) => drift.reset());
        return;
      }
      if (!measured && bag.current) {
        measured = measure(layer, bag.current);
        host.dataset.held = '';
        host.style.setProperty('--hold-shift', `${measured.shift.toFixed(1)}px`);
        host.style.setProperty('--hold-zoom', String(measured.zoom));
        behind.style.setProperty('--title-top', `${measured.titleTop.toFixed(1)}px`);
        layer.style.setProperty('--middle', `${measured.middle.toFixed(1)}px`);
      }
      if (!measured) return;
      time += delta;
      pointer.x = damp(pointer.x, mouse.x, POINTER_FOLLOW, delta);
      pointer.y = damp(pointer.y, mouse.y, POINTER_FOLLOW, delta);
      host.style.setProperty('--fill', progress.toFixed(3));
      host.style.setProperty('--hold', smoothstep(progress, 0, 0.24).toFixed(3));
      behind.style.setProperty('--develop', smoothstep(progress, 0.14, 1).toFixed(3));
      behind.style.setProperty('--creep', isAnimated ? Math.min(CREEP.most, time * CREEP.speed).toFixed(4) : '0');

      const elements = layer.querySelectorAll<HTMLElement>(`[data-bagful="${bagful}"] [data-thing]`);
      const { view } = measured;
      elements.forEach((element, index) => {
        const thing = BAGFULS[bagful]?.things[index];
        const drift = drifts[bagful]?.[index];
        if (!thing || !drift) return;
        const isOut = opener.isHeld ? progress > FIRST_OUT + index * OUT_GAP : false;
        const news = drift.step(element, { isOut, isAnimated, time, delta, view, pointer });
        if (news === 'left') element.style.setProperty('--side', `${sideOf(thing, view).toFixed(0)}px`);
        if (news) knock(THINGS[thing.id].sound, LOUDNESS[news], PITCH.FROM + index * PITCH.STEP);
      });
    });
    window.addEventListener('pointermove', onMove, { passive: true });
    return () => {
      stop();
      window.removeEventListener('pointermove', onMove);
      delete host.dataset.held;
      host.style.removeProperty('--hold');
    };
  }, [opener, section, bag, drifts]);

  const title = BAGFULS[state.bagful]?.title ?? '';
  const isShut = state.phase === 'shut';
  return (
    <>
      <div aria-hidden="true" className="hold-layer -z-1">
        <div ref={back} className="hold-view hold-place">
          {BAGFULS.slice(0, fetched).map(({ id, place }, index) => (
            <picture key={id} hidden={index !== state.bagful}>
              <source media={PHONE} srcSet={PLACES[place].tall} />
              <img src={PLACES[place].wide} alt="" decoding="async" fetchPriority="low" draggable={false} className="hold-photo" />
            </picture>
          ))}
          <span className="hold-shade" />
          <span className="hold-grain" />
          <span className="hold-title headline" style={{ '--letters': title.length } as CSSProperties}>
            {title}
          </span>
        </div>
      </div>
      <div aria-hidden="true" className="hold-layer z-10">
        <div ref={front} className="hold-view">
          {BAGFULS.slice(0, fetched).map(({ id: day, things }, index) => (
            <div key={day} data-bagful={index} hidden={isShut || index !== state.bagful}>
              {things.map(({ id }) => {
                const { src, width, height } = THINGS[id];
                return (
                  <span key={id} data-thing="" className="hold-thing">
                    <img src={src} width={width} height={height} alt="" decoding="async" fetchPriority="low" draggable={false} className={width > height ? 'h-auto w-(--side)' : 'h-(--side) w-auto'} />
                  </span>
                );
              })}
            </div>
          ))}
        </div>
      </div>
    </>
  );
}
