import { HOUSE_IDS, type HouseId } from './constants';
import { audio } from '@/lib/audio';
import { playDrum, playGong, type DrumId } from './sound';

/** Sixteen steps to a bar. A rave's pulse, on a school bench. */
export const TEMPO = { BPM: 122, STEPS: 16, STEPS_PER_BEAT: 4 } as const;
const STEP_SECONDS = 60 / TEMPO.BPM / TEMPO.STEPS_PER_BEAT;
/** Hits are booked this far ahead on the audio clock, so a busy page never makes the beat stumble. */
const LOOK_AHEAD_SECONDS = 0.12;
const TICK_MS = 30;
const RESYNC_SECONDS = 0.05;
/** With every house in, the class plays this many bars, goes silent, and then the gong. */
const BARS_BEFORE_HUSH = 1;
const HUSH_SECONDS = 1.7;

type Hits = ReadonlyArray<readonly [step: number, loudness: number]>;
interface Part {
  drum: DrumId;
  hits: Hits;
}

/** Each house has its own thing to hit. Any one of them works alone, and together they lock into one groove. */
export const HOUSE_PARTS: Record<HouseId, Part> = {
  chai: { drum: 'bench', hits: [[0, 1], [3, 0.7], [6, 0.9], [10, 1], [12, 0.6], [13, 0.5]] },
  patang: { drum: 'ghungroo', hits: [[2, 1], [6, 0.8], [10, 1], [14, 0.8], [15, 0.5]] },
  auto: { drum: 'dabba', hits: [[4, 1], [12, 1], [15, 0.45]] },
  rocket: { drum: 'stomp', hits: [[0, 1], [4, 1], [8, 1], [12, 1]] },
};
/** Hits softer than this are heard but do not move anyone, so nobody has to jump four times a second. */
const JUMP_LOUDNESS = 0.8;
/** How many steps a jump takes to come back down. */
const JUMP_STEPS = 3.4;
/** The dhol joins after the gong. */
const DHOL: readonly Part[] = [
  { drum: 'dha', hits: [[0, 1], [6, 0.8], [8, 0.9], [14, 0.7]] },
  { drum: 'na', hits: [[2, 0.8], [3, 0.6], [5, 0.7], [7, 0.8], [10, 0.8], [11, 0.6], [13, 0.8], [15, 0.7]] },
];

/** building: houses are joining. hush: everyone stops. drop: gong, dhol, all hands up. */
export type BeatPhase = 'off' | 'building' | 'hush' | 'drop';
export interface BeatState {
  phase: BeatPhase;
  houses: readonly HouseId[];
}

const OFF: BeatState = { phase: 'off', houses: [] };

/** The class playing together. One of these runs the sound and the picture, so they can't drift apart. */
export class Beat {
  private state = OFF;
  private readonly listeners = new Set<() => void>();
  private timer: ReturnType<typeof setInterval> | undefined;
  /** When step 0 was played, and the next step to book. Seconds on `clock`. */
  private startedAt = 0;
  private nextStep = 0;
  private fullSince: number | undefined;
  private droppedAt = -Infinity;
  /** Add this to `clock` to get the audio clock. Unknown until something is booked. */
  private toAudio: number | undefined;

  /** `onDrop` runs at the gong. `clock` is only for tests. */
  constructor(
    private readonly onDrop: () => void = () => undefined,
    private readonly clock: () => number = () => performance.now() / 1000,
  ) {}

  readonly subscribe = (listener: () => void): (() => void) => {
    this.listeners.add(listener);
    return () => this.listeners.delete(listener);
  };
  readonly snapshot = (): BeatState => this.state;

  /** A house joins or leaves. The first one in starts the beat, the last one out ends it. */
  toggle(house: HouseId): void {
    const isIn = this.state.houses.includes(house);
    const houses = HOUSE_IDS.filter((id) => (id === house ? !isIn : this.state.houses.includes(id)));
    if (!houses.length) {
      this.stop();
      return;
    }
    if (this.state.phase === 'off') this.start();
    this.fullSince = houses.length === HOUSE_IDS.length ? this.nextBar() : undefined;
    this.set({ phase: 'building', houses });
  }

  /** Brings in every house that is missing. */
  fill(): void {
    HOUSE_IDS.filter((id) => !this.state.houses.includes(id)).forEach((id) => this.toggle(id));
  }

  stop(): void {
    clearInterval(this.timer);
    this.timer = undefined;
    this.fullSince = undefined;
    if (this.state !== OFF) this.set(OFF);
  }

  /** 1 on the beat, falling to 0 before the next. What every light and hand moves to. */
  pulse(): number {
    const at = this.steps();
    return at < 0 ? 0 : (1 - ((at / TEMPO.STEPS_PER_BEAT) % 1)) ** 2;
  }

  /** Where in the bar we are, 0 to 15. -1 when nothing is playing. */
  step(): number {
    const at = this.steps();
    return at < 0 ? -1 : Math.floor(at % TEMPO.STEPS);
  }

  /** 1 when this house's drum is hit, falling to 0. Its people jump to it. */
  bounce(house: HouseId): number {
    const at = this.steps();
    if (at < 0 || !this.state.houses.includes(house)) return 0;
    const ages = HOUSE_PARTS[house].hits.filter(([, loudness]) => loudness >= JUMP_LOUDNESS).map(([on]) => (at - on + TEMPO.STEPS) % TEMPO.STEPS);
    return Math.max(0, 1 - Math.min(...ages) / JUMP_STEPS) ** 2;
  }

  /** Seconds since the gong. Infinity before it. */
  sinceDrop(): number {
    return this.state.phase === 'drop' ? this.clock() - this.droppedAt : Infinity;
  }

  /** Books every hit that falls inside the next moment. Public so tests can turn the handle. */
  tick(): void {
    const now = this.clock();
    if (this.state.phase === 'hush') {
      if (now >= this.droppedAt) this.drop(now);
      return;
    }
    while (this.startedAt + this.nextStep * STEP_SECONDS < now + LOOK_AHEAD_SECONDS) {
      if (this.state.phase === 'building' && this.fullSince !== undefined && this.nextStep >= this.fullSince + BARS_BEFORE_HUSH * TEMPO.STEPS) {
        this.droppedAt = now + HUSH_SECONDS;
        this.set({ ...this.state, phase: 'hush' });
        return;
      }
      this.book(this.nextStep);
      this.nextStep += 1;
    }
  }

  /** Steps since the beat began. -1 when it is not playing. */
  private steps(): number {
    if (this.state.phase === 'off' || this.state.phase === 'hush') return -1;
    return Math.max((this.clock() - this.startedAt) / STEP_SECONDS, -1);
  }

  private start(): void {
    this.startedAt = this.clock() + LOOK_AHEAD_SECONDS / 2;
    this.nextStep = 0;
    this.timer = setInterval(() => this.tick(), TICK_MS);
  }

  private drop(now: number): void {
    playGong();
    this.droppedAt = now;
    this.startedAt = now;
    this.nextStep = 0;
    this.set({ ...this.state, phase: 'drop' });
    this.onDrop();
  }

  private nextBar(): number {
    return Math.ceil(this.nextStep / TEMPO.STEPS) * TEMPO.STEPS;
  }

  private book(step: number): void {
    const ctx = audio();
    if (ctx?.state !== 'running') return;
    // The beat runs on the page's clock, so it still moves when sound is blocked. The audio clock moves in small jumps,
    // so the gap between the two is kept, and measured again only when it is clearly wrong.
    const gap = ctx.currentTime - this.clock();
    if (this.toAudio === undefined || Math.abs(gap - this.toAudio) > RESYNC_SECONDS) this.toAudio = gap;
    const at = Math.max(this.startedAt + step * STEP_SECONDS + this.toAudio, ctx.currentTime);
    const inBar = step % TEMPO.STEPS;
    const parts = [...this.state.houses.map((id) => HOUSE_PARTS[id]), ...(this.state.phase === 'drop' ? DHOL : [])];
    parts.forEach(({ drum, hits }) => hits.forEach(([on, loudness]) => on === inBar && playDrum(ctx, drum, at, loudness)));
  }

  private set(state: BeatState): void {
    this.state = state;
    this.listeners.forEach((listener) => listener());
  }
}
