import { useCallback, useEffect, useRef, useState } from 'react';
import { SoundButton } from '@/components/ui/SoundButton';
import { SpaceKey } from '@/components/ui/SpaceKey';
import { PLACES } from '@/features/belongings/places';
import { THINGS } from '@/features/belongings/things';
import { useHoldKey } from '@/hooks/useHoldKey';
import { useAmbientMotion } from '@/hooks/useMotionPreference';
import { useSoundStore } from '@/hooks/useSound';
import { audio } from '@/lib/audio';
import { cn } from '@/lib/cn';
import { useFilm } from '../film/useFilm';
import { LastPeriod as Period, type Hit, type Period as PeriodName } from '../lastPeriod';
import { playDrum, playGong, wall } from '../sound';

const PHONE = '(max-aspect-ratio: 1/1)';
/** A tap holds it till the bell and a while after. */
const HELD_FOR_YOU_MS = 6500;
/** How long the ball fills the screen before a hand that has already let go brings the classroom back. */
const SIX_MS = 2600;
/** Pixels the room jumps when a desk is hit. */
const JOLT = 7;

/** Hits go through the classroom wall until the bell, and straight to you after it. */
function useClassSounds() {
  const through = useRef<ReturnType<typeof wall> | null>(null);
  return useCallback((hit: Hit, clear: number, isOutside: boolean) => {
    if (!useSoundStore.getState().isOn) return;
    const ctx = audio();
    if (ctx?.state !== 'running') return;
    through.current ??= wall(ctx);
    through.current.open(isOutside ? 1 : clear * 0.45);
    playDrum(ctx, hit.drum, ctx.currentTime, hit.loudness, through.current.node);
  }, []);
}

/** One minute to four, in a real classroom. Hold it out till the bell and everyone is in the gully, till the ball comes at you. */
export function LastPeriod() {
  const section = useRef<HTMLElement>(null);
  const seconds = useRef<HTMLSpanElement>(null);
  const isAnimated = useAmbientMotion();
  const play = useClassSounds();
  const [period, setPeriod] = useState<PeriodName>('class');
  const video = useRef<HTMLVideoElement>(null);
  const film = useFilm(section, isAnimated, PHONE);
  const [isFilm, setIsFilm] = useState(false);
  const [isSix, setIsSix] = useState(false);
  /** The film plays to its end even if the key is let go. This remembers that it was. */
  const run = useRef<{ isRolling: boolean; isLetGo: boolean; timer?: ReturnType<typeof setTimeout> }>({ isRolling: false, isLetGo: false });

  const startFilm = useCallback(() => {
    const element = video.current;
    if (!element || element.readyState < HTMLMediaElement.HAVE_CURRENT_DATA) return;
    element.currentTime = 0;
    run.current.isRolling = true;
    setIsFilm(true);
    element.play().catch(() => {
      run.current.isRolling = false;
      setIsFilm(false);
    });
  }, []);
  const stopFilm = useCallback(() => {
    clearTimeout(run.current.timer);
    run.current = { isRolling: false, isLetGo: false };
    video.current?.pause();
    setIsFilm(false);
    setIsSix(false);
  }, []);
  const [last] = useState(() => {
    const made: Period = new Period(
      (hit) => play(hit, made.progress, made.period === 'bell'),
      (next) => {
        setPeriod(next);
        if (next === 'bell' && useSoundStore.getState().isOn) playGong();
      },
    );
    return made;
  });

  const onHold = useCallback(() => {
    if (useSoundStore.getState().isOn) audio();
    run.current.isLetGo = false;
    last.hold();
  }, [last]);
  const onRelease = useCallback(() => {
    if (run.current.isRolling) run.current.isLetGo = true;
    else last.release();
  }, [last]);
  const onFilmEnd = useCallback(() => {
    setIsSix(true);
    run.current.timer = setTimeout(() => {
      run.current.isRolling = false;
      if (run.current.isLetGo) last.release();
    }, SIX_MS);
  }, [last]);
  useEffect(() => () => clearTimeout(run.current.timer), []);

  const { isDown, buttonProps } = useHoldKey({ area: section, isSpaceOn: isAnimated, onHold, onRelease, heldForYouMs: HELD_FOR_YOU_MS });

  // Runs only from the press until everything is back where it was.
  const isBusy = period !== 'class';
  useEffect(() => {
    const room = section.current;
    if (!room || !isBusy) return;
    let frame = 0;
    let before = performance.now();
    let was = last.period;
    const move = (now: number) => {
      last.tick((now - before) / 1000, isAnimated);
      if (last.period !== was) {
        was = last.period;
        if (was === 'bell') startFilm();
        else stopFilm();
      }
      before = now;
      const jolt = isAnimated ? last.shake * JOLT * (0.35 + 0.65 * last.progress) : 0;
      room.style.setProperty('--fill', last.progress.toFixed(3));
      room.style.setProperty('--jolt-x', `${((Math.random() - 0.5) * jolt).toFixed(1)}px`);
      room.style.setProperty('--jolt-y', `${((Math.random() - 0.5) * jolt).toFixed(1)}px`);
      if (seconds.current) seconds.current.textContent = String(last.seconds).padStart(2, '0');
      frame = requestAnimationFrame(move);
    };
    frame = requestAnimationFrame(move);
    return () => {
      cancelAnimationFrame(frame);
      for (const name of ['--fill', '--jolt-x', '--jolt-y']) room.style.removeProperty(name);
    };
  }, [last, isBusy, isAnimated, startFilm, stopFilm]);

  const isOut = period === 'bell';
  const { src, width, height } = THINGS.ball;
  return (
    <section ref={section} aria-labelledby="last-period-title" data-period={period} data-film={isFilm || undefined} data-six={isSix || undefined} className="last-period relative isolate z-1 h-svh min-h-[600px] overflow-hidden bg-night text-chalk">
      <picture>
        <source media={PHONE} srcSet={PLACES.oldClassroom.tall} />
        <img src={PLACES.oldClassroom.wide} alt="" loading="lazy" decoding="async" draggable={false} className="last-period-room" />
      </picture>
      <picture>
        <source media={PHONE} srcSet={PLACES.maidan.tall} />
        <img src={PLACES.maidan.wide} alt="" loading="lazy" decoding="async" draggable={false} className="last-period-maidan" />
      </picture>
      {film && <video ref={video} src={film} muted playsInline preload="auto" tabIndex={-1} aria-hidden="true" onEnded={onFilmEnd} className="last-period-film" />}
      <span aria-hidden="true" className="last-period-shade" />
      <span aria-hidden="true" className="last-period-grain" />

      <h2 id="last-period-title" className="sr-only">
        One minute to four, last period
      </h2>
      <p aria-hidden="true" className={cn('last-period-clock headline', isOut && 'hidden')}>
        3:59<span className="last-period-seconds">:<span ref={seconds}>00</span></span>
      </p>
      {isOut && (!isFilm || isSix) && (
        <p aria-hidden="true" className="last-period-shout headline">
          Chhutti!
        </p>
      )}
      {isOut && !isFilm && <img src={src} width={width} height={height} alt="" className="last-period-ball" />}
      {isFilm && <p className="absolute inset-x-0 bottom-3 z-2 text-center text-xs font-medium lg:bottom-5">Film made with AI, until our first real run.</p>}

      <div className="absolute inset-x-0 bottom-0 z-2 flex flex-col items-center gap-5 px-4 pb-10 text-center lg:pb-14">
        <p aria-live="polite" className="flex h-14 max-w-[36ch] items-end text-lg leading-snug font-semibold text-balance lg:text-xl">
          {isOut ? 'Bell! Everyone out. Sundays, 4 pm, Delhi NCR and Jaipur.' : 'The last minute of the last period was the longest one of the week.'}
        </p>
        <div className="grid grid-cols-[1fr_auto_1fr] items-center gap-3 text-base font-semibold whitespace-nowrap sm:text-[17px]">
          <span aria-hidden="true" className={cn('text-right transition-opacity duration-300', isBusy && 'opacity-0')}>
            Hold
          </span>
          <SpaceKey aria-label="Hold till the bell rings" isDown={isDown} isFull={isOut} {...buttonProps} />
          <span aria-hidden="true" className={cn('transition-opacity duration-300', isBusy && 'opacity-0')}>
            till the bell
          </span>
        </div>
      </div>
      <SoundButton className="absolute right-4 bottom-10 z-2 flex size-11 items-center justify-center rounded-full border-[1.5px] border-chalk/40 text-chalk hover:border-chalk max-sm:top-[calc(var(--nav-height)+1rem)] max-sm:bottom-auto lg:right-12 lg:bottom-14" />
    </section>
  );
}
