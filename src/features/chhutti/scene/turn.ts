import { damp } from '@/lib/maths';

const FOLLOW = 7;
const RADIANS_PER_WIDTH = Math.PI * 1.4;

/** A turn you can drag. Holds the angle outside React, so dragging never re-renders the page. */
export class Turn {
  private target = 0;
  private current = 0;
  private lastX: number | null = null;

  constructor(private readonly rest = 0) {
    this.target = rest;
    this.current = rest;
  }

  get isDragging(): boolean {
    return this.lastX !== null;
  }

  grab(x: number): void {
    this.lastX = x;
  }

  drag(x: number, width: number): void {
    if (this.lastX === null || width === 0) return;
    this.target += ((x - this.lastX) / width) * RADIANS_PER_WIDTH;
    this.lastX = x;
  }

  /** Lets go. The hand comes back to face you the short way round. */
  release(): void {
    this.lastX = null;
    this.target = this.rest + Math.round((this.target - this.rest) / (Math.PI * 2)) * Math.PI * 2;
  }

  /** One full spin, to show the whole band. */
  spin(): void {
    this.target += Math.PI * 2;
  }

  /** Moves towards the target and returns the angle for this frame. */
  step(delta: number): number {
    this.current = damp(this.current, this.target, FOLLOW, delta);
    return this.current;
  }
}
