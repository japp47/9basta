import { clamp } from '@/lib/maths';
import { HOUSE_PARTS, TEMPO } from './beat';
import { HOUSE_IDS } from './constants';
import type { DrumId } from './sound';

/** Seconds of holding till the bell, and how quickly it all falls back. */
export const TILL_BELL = 3;
const FALL = 0.4;
/** Fingers on a desk: a tap every so often, then a roll. Seconds between taps, at the start and at the bell. */
const TAP_GAP = { from: 0.46, to: 0.085 } as const;
const TAPS: readonly DrumId[] = ['bench', 'bench', 'dabba', 'bench'];
const STEP_SECONDS = 60 / TEMPO.BPM / TEMPO.STEPS_PER_BEAT;
const LONGEST_STEP = 0.1;
const SHAKE_FADE = 9;

export type Period = 'class' | 'waiting' | 'bell';
export interface Hit {
  drum: DrumId;
  loudness: number;
}

/**
 * The last minute of the last period. Hold, and the minute runs out while the class drums on its desks; at the end the bell goes and
 * everyone is out in the open. Let go and it is one minute to four again. Mutable on purpose: it changes every frame.
 */
export class LastPeriod {
  period: Period = 'class';
  /** How much of the minute has gone, 0 to 1. */
  progress = 0;
  /** 1 when something is hit, falling to 0. */
  shake = 0;
  isHeld = false;
  private untilTap = 0;
  private taps = 0;
  private step = 0;

  constructor(
    private readonly onHit: (hit: Hit) => void,
    private readonly onPeriod: (period: Period) => void,
  ) {}

  hold(): void {
    this.isHeld = true;
    if (this.period === 'class') this.go('waiting');
  }

  release(): void {
    this.isHeld = false;
    if (this.period === 'bell') this.go('waiting');
  }

  /** Nothing moving and nobody holding. */
  get isAtRest(): boolean {
    return !this.isHeld && this.progress === 0;
  }

  /** Seconds on the clock on the wall, past 3:59. */
  get seconds(): number {
    return Math.min(59, Math.floor(this.progress * 60));
  }

  tick(delta: number, isAnimated: boolean): void {
    const dt = Math.min(delta, LONGEST_STEP);
    this.shake = Math.max(0, this.shake - this.shake * SHAKE_FADE * dt);
    if (this.isHeld) {
      this.progress = isAnimated ? clamp(this.progress + dt / TILL_BELL, 0, 1) : 1;
      if (this.period === 'waiting' && this.progress === 1) {
        this.untilTap = 0;
        this.step = 0;
        this.go('bell');
      }
      this.drum(dt);
      return;
    }
    this.progress = isAnimated ? clamp(this.progress - dt / FALL, 0, 1) : 0;
    if (this.progress === 0 && this.period !== 'class') {
      this.untilTap = 0;
      this.go('class');
    }
  }

  private drum(dt: number): void {
    this.untilTap -= dt;
    while (this.untilTap <= 0) {
      if (this.period === 'bell') {
        const inBar = this.step % TEMPO.STEPS;
        for (const id of HOUSE_IDS) for (const [on, loudness] of HOUSE_PARTS[id].hits) if (on === inBar) this.hit({ drum: HOUSE_PARTS[id].drum, loudness });
        this.step += 1;
        this.untilTap += STEP_SECONDS;
      } else {
        const drum = TAPS[this.taps % TAPS.length];
        if (drum) this.hit({ drum, loudness: 0.45 + 0.55 * this.progress });
        this.taps += 1;
        this.untilTap += TAP_GAP.from * (TAP_GAP.to / TAP_GAP.from) ** this.progress;
      }
    }
  }

  private hit(hit: Hit): void {
    this.shake = Math.max(this.shake, hit.loudness);
    this.onHit(hit);
  }

  private go(period: Period): void {
    this.period = period;
    this.onPeriod(period);
  }
}
