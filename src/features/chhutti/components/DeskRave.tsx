import { useEffect, useRef, useState, useSyncExternalStore, type RefObject } from 'react';
import { useAmbientMotion } from '@/hooks/useMotionPreference';
import { useInView } from '@/hooks/useInView';
import { cn } from '@/lib/cn';
import { Beat, HOUSE_PARTS, TEMPO, type BeatState } from '../beat';
import { HOUSE_IDS, HOUSES, type HouseId } from '../constants';
import { nightButton } from './nightButton';
import { Photo } from './Photo';

const STEPS = Array.from({ length: TEMPO.STEPS }, (_, step) => step);

function line({ phase, houses }: BeatState): string {
  if (phase === 'hush') return 'Shhh. Hands up.';
  if (phase === 'drop') return 'That is a Desk Rave.';
  const missing = HOUSE_IDS.length - houses.length;
  if (phase === 'off') return 'Tap a box to start its sound.';
  return missing ? `${missing} more ${missing === 1 ? 'house' : 'houses'} to go.` : 'Full class. Wait for it.';
}

/** Nobody wants a drum loop from a tab they have left. */
function useQuietWhenAway(beat: Beat, isInView: boolean): void {
  useEffect(() => {
    if (!isInView) beat.stop();
  }, [beat, isInView]);
  useEffect(() => {
    const onHide = () => document.hidden && beat.stop();
    document.addEventListener('visibilitychange', onHide);
    return () => {
      document.removeEventListener('visibilitychange', onHide);
      beat.stop();
    };
  }, [beat]);
}

/** Every frame while it plays: where the marker is on the pads, and how bright the crowd is. Nothing re-renders. */
function useBeatLights(room: RefObject<HTMLElement | null>, beat: Beat, isPlaying: boolean): void {
  const ambient = useAmbientMotion();
  useEffect(() => {
    const place = room.current;
    if (!isPlaying || !place) return;
    let frame = 0;
    const move = () => {
      place.style.setProperty('--step', String(Math.max(beat.step(), 0)));
      if (ambient) place.style.setProperty('--beat', beat.pulse().toFixed(3));
      frame = requestAnimationFrame(move);
    };
    move();
    return () => {
      cancelAnimationFrame(frame);
      place.style.removeProperty('--beat');
    };
  }, [room, beat, isPlaying, ambient]);
}

function Pad({ id, isIn, isHushed, onToggle }: { id: HouseId; isIn: boolean; isHushed: boolean; onToggle: () => void }) {
  const house = HOUSES[id];
  const hits = new Set(HOUSE_PARTS[id].hits.map(([step]) => step));
  return (
    <button
      type="button"
      aria-pressed={isIn}
      onClick={onToggle}
      className={cn(
        'flex min-h-[124px] cursor-pointer flex-col justify-between gap-5 rounded-card border-[1.5px] p-4 text-left transition-[color,background-color,border-color,opacity,transform] duration-150 active:scale-[.97] lg:min-h-[190px] lg:p-5',
        isIn ? 'border-lamp bg-lamp text-night-deep' : 'border-chalk/30 bg-night-deep/75 text-chalk hover:border-chalk',
        isHushed && 'opacity-40',
      )}
    >
      <span className="flex flex-col gap-1">
        <span className="headline text-[clamp(1.25rem,.9rem+1.35vw,2rem)] leading-none tracking-[-0.03em]">{house.plays}</span>
        <span className={cn('text-sm font-medium', !isIn && 'text-dust')}>{house.name} house</span>
      </span>
      <span aria-hidden="true" className="relative grid grid-cols-16 gap-[2px]">
        {STEPS.map((step) => (
          <span key={step} className={cn('h-2.5 rounded-[2px] bg-current', hits.has(step) ? 'opacity-100' : 'opacity-20')} />
        ))}
        {isIn && !isHushed && <span className="absolute -inset-y-1 left-0 w-[calc(100%/16)] translate-x-[calc(var(--step,0)*100%)] rounded-[4px] border-2 border-night-deep" />}
      </span>
    </button>
  );
}

/** The last part of a Sunday, playable. Four houses, four sounds; bring them all in and the whole room goes up. */
export function DeskRave() {
  const room = useRef<HTMLElement>(null);
  const [beat] = useState(() => new Beat());
  const state = useSyncExternalStore(beat.subscribe, beat.snapshot, beat.snapshot);
  const isPlaying = state.phase !== 'off';
  const isFull = state.houses.length === HOUSE_IDS.length;
  useQuietWhenAway(beat, useInView(room, '0px'));
  useBeatLights(room, beat, isPlaying);

  return (
    <section ref={room} aria-labelledby="desk-rave-title" className="relative isolate z-1 overflow-hidden bg-night-deep">
      <Photo id="crowd" className="absolute inset-0 -z-2 size-full object-cover object-[50%_30%]" />
      {/* The room gets lighter as houses join, and a little lighter again on each beat: about two soft swells a second. */}
      <span
        aria-hidden="true"
        className={cn(
          'absolute inset-0 -z-1 bg-night-deep transition-opacity duration-700',
          state.phase === 'hush' ? 'opacity-95' : 'opacity-[calc(.8-var(--in)*.075-var(--beat,0)*.12)]',
          isPlaying && state.phase !== 'hush' && 'duration-0',
          ['[--in:0]', '[--in:1]', '[--in:2]', '[--in:3]', '[--in:4]'][state.houses.length],
        )}
      />
      <span aria-hidden="true" className="absolute inset-0 -z-1 bg-linear-to-t from-night-deep via-transparent to-night" />
      <div className="wrap flex min-h-svh flex-col justify-between gap-12 pt-28 pb-14 lg:pt-32 lg:pb-16">
        <div className="flex flex-col gap-6">
          <h2 id="desk-rave-title" className="headline text-[clamp(3rem,.5rem+9.6vw,10.5rem)]">
            No DJ. <br />
            Just desks.
          </h2>
          <p className="max-w-[46ch] text-lg leading-normal text-chalk/90">
            Remember drumming on the desk when the teacher left the room? After the run the whole class does it together, one sound for each house. We call it the Desk Rave.
          </p>
        </div>
        <div className="flex flex-col gap-5">
          <div className="flex flex-wrap items-center justify-between gap-x-8 gap-y-4">
            <p aria-live="polite" className="text-lg font-semibold text-lamp">
              {line(state)}
            </p>
            <button type="button" onClick={() => (isFull ? beat.stop() : beat.fill())} className={nightButton(isFull ? 'line' : 'lamp')}>
              {isFull ? 'Stop' : 'Bring in all four'}
            </button>
          </div>
          <div role="group" aria-label="The four houses" className="grid grid-cols-2 gap-2.5 lg:grid-cols-4 lg:gap-4">
            {HOUSE_IDS.map((id) => (
              <Pad key={id} id={id} isIn={state.houses.includes(id)} isHushed={state.phase === 'hush'} onToggle={() => beat.toggle(id)} />
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
