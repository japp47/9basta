import { clamp } from '@/lib/maths';

/** A bag on a hook. Heavy: about a second and a half there and back, and it settles in a few swings. */
const PULL = 17;
const DRAG = 1.1;
const FOLLOW = 14;
const WIDEST = 0.75;
const FASTEST = 5;
const LONGEST_STEP = 1 / 30;
const STILL = 0.0015;

/** Swings from its top. Angles are in radians. Mutable on purpose: it changes every frame. */
export class Swing {
  angle = 0;
  private speed = 0;
  /** Where a hand is holding it, if one is. */
  private held: number | null = null;

  push(speed: number): void {
    this.speed = clamp(this.speed + speed, -FASTEST, FASTEST);
  }

  hold(angle: number): void {
    this.held = clamp(angle, -WIDEST, WIDEST);
  }

  letGo(): void {
    this.held = null;
  }

  get isStill(): boolean {
    return this.held === null && Math.abs(this.angle) < STILL && Math.abs(this.speed) < STILL * 10;
  }

  step(delta: number): void {
    const dt = Math.min(delta, LONGEST_STEP);
    if (this.held === null) this.speed += (-PULL * Math.sin(this.angle) - DRAG * this.speed) * dt;
    else this.speed = (this.held - this.angle) * FOLLOW;
    this.angle = clamp(this.angle + this.speed * dt, -WIDEST, WIDEST);
    if (this.isStill) {
      this.angle = 0;
      this.speed = 0;
    }
  }
}
