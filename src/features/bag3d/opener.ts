import { clamp, smoothstep } from '@/lib/maths';

/** How the bag opens. `progress` runs 0 to 1 while it is held, and back again when it is let go. */
const OPENING = {
  /** Per second. A zip sticks at first, then runs. */
  SPEED_FROM: 0.42,
  SPEED_TO: 0.85,
  /** Letting go is much quicker than holding, so it snaps shut. */
  CLOSE_SPEED: 2.1,
  /** The zip is across by here, and the flap drops. */
  FLAP_AT: 0.42,
  STIFFNESS: 95,
  DAMPING: 11,
} as const;
const LONGEST_STEP = 1 / 30;

/** How far along it is, for anything that is drawn by React. */
export type OpenPhase = 'shut' | 'opening' | 'open' | 'full';
export interface OpenState {
  phase: OpenPhase;
  /** Which bagful is inside. */
  bagful: number;
}

export interface OpenFrame {
  opener: Opener;
  delta: number;
  isAnimated: boolean;
}
type Follower = (frame: OpenFrame) => void;

/**
 * Opening state shared by the key you hold and the render loop. Everything that moves reads these numbers, so the zip, the flap,
 * the photo behind, the things inside and the sound always agree. Mutable on purpose and never rendered, like the Turntable.
 */
export class Opener {
  isHeld = false;
  progress = 0;
  /** 0 shut, 1 hanging open. Springs a little past. */
  flap = 0;
  /** Which bagful is inside. The next one goes in each time the bag has been shut. */
  bagful: number;
  private flapSpeed = 0;
  private phase: OpenPhase = 'shut';
  private readonly followers = new Set<Follower>();

  constructor(
    private readonly bagfuls: number,
    private readonly onChange: (state: OpenState) => void,
    /** No rush of air from inside. For a bag that stays open for a long time. */
    readonly isQuiet = false,
  ) {
    this.bagful = bagfuls - 1;
  }

  hold(): void {
    if (this.progress === 0 && !this.isHeld) this.bagful = (this.bagful + 1) % this.bagfuls;
    this.isHeld = true;
    this.report();
  }

  release(): void {
    this.isHeld = false;
  }

  /** Runs on every frame, after the bag has moved. Returns a way to stop. */
  follow(follower: Follower): () => void {
    this.followers.add(follower);
    return () => this.followers.delete(follower);
  }

  /** How far the zip has run, 0 to 1. */
  get zip(): number {
    return clamp(this.progress / OPENING.FLAP_AT, 0, 1);
  }

  /** The bag settling into its place in the scene, 0 to 1. */
  get room(): number {
    return smoothstep(this.progress, 0, 0.6);
  }

  /** Call once per frame. Without motion it is simply open or shut. */
  step(delta: number, isAnimated: boolean): void {
    if (!isAnimated) {
      this.progress = this.isHeld ? 1 : 0;
      this.flap = this.progress;
      this.flapSpeed = 0;
    } else {
      const dt = Math.min(delta, LONGEST_STEP);
      const speed = this.isHeld ? OPENING.SPEED_FROM + (OPENING.SPEED_TO - OPENING.SPEED_FROM) * this.progress : -OPENING.CLOSE_SPEED;
      this.progress = clamp(this.progress + speed * dt, 0, 1);
      const target = this.progress > OPENING.FLAP_AT ? 1 : 0;
      this.flapSpeed += (OPENING.STIFFNESS * (target - this.flap) - OPENING.DAMPING * this.flapSpeed) * dt;
      this.flap += this.flapSpeed * dt;
      if (this.flap < 0) {
        this.flap = 0;
        this.flapSpeed = 0;
      }
    }
    this.report();
    for (const follower of this.followers) follower({ opener: this, delta, isAnimated });
  }

  private report(): void {
    const { progress, isHeld } = this;
    const phase = progress === 1 ? 'full' : progress > OPENING.FLAP_AT ? 'open' : progress > 0 || isHeld ? 'opening' : 'shut';
    if (phase === this.phase) return;
    this.phase = phase;
    this.onChange({ phase, bagful: this.bagful });
  }
}
