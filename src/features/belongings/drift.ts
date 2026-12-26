import { clamp, damp, smoothstep } from '@/lib/maths';
import type { ThingId } from './things';

/** Across and down from the middle of the screen, as a share of its width and height. */
type Spot = readonly [number, number];

export interface Packed {
  id: ThingId;
  /** Longest side, as a share of the screen's shorter side. */
  size: number;
  /** Where it hangs on a wide screen, and on a phone. */
  wide: Spot;
  tall: Spot;
  /** Degrees. */
  turn: number;
  /** 0 far, 1 close to you. Close things move more with the mouse. */
  depth: number;
}

/** Up is stiffer than across, so things leave upwards first and then spread out, as if they were thrown. */
const PULL = { x: 34, y: 62 } as const;
/** Under 1 swings a little past the spot before it settles. */
const SETTLE = 0.62;
/** In the hand it trails a little and leans the way it is going, so it has some weight. */
const CARRY = { follow: 20, lean: 0.018, most: 16 } as const;
const LEVEL = 9;
const LONGEST_STEP = 1 / 30;
const GROW = 7;
/** Falling back in: quick, and straight for the bag. */
const RETURN = 13;
const SMALLEST = 0.12;
const TUMBLE_DEGREES = 70;
const PHASE_GAP = 1.7;
/** How far close things shift with the mouse, as a share of the screen. */
const PARALLAX = 0.022;
/** Bobbing, as a share of the screen's height, and in degrees. */
const BOB = { height: 0.009, degrees: 2.2 } as const;

/** On a tall screen things may fill this much of its width, but never outgrow the bag. */
const TALL = { width: 0.92, height: 0.5 } as const;
const LARGEST = 1100;

export interface View {
  width: number;
  height: number;
  /** The mouth of the bag, in pixels from the middle of the view. */
  mouth: { x: number; y: number };
}

export interface DriftFrame {
  isOut: boolean;
  isAnimated: boolean;
  time: number;
  delta: number;
  view: View;
  /** The mouse, -1 to 1 from the middle. */
  pointer: { x: number; y: number };
  /** Where it is being carried to, while somebody has hold of it. */
  hand?: { x: number; y: number } | undefined;
}

/** One photographed thing: its way out of the bag, its time in the air, and its fall back in. Mutable on purpose. */
export class Drift {
  readonly at = { x: 0, y: 0 };
  private speed = { x: 0, y: 0 };
  private size = 0;
  private lean = 0;
  private wasOut = false;
  private readonly phase: number;

  constructor(
    private readonly thing: Packed,
    index: number,
  ) {
    this.phase = index * PHASE_GAP;
  }

  /** Back in the bag, ready for next time. */
  reset(): void {
    this.size = 0;
    this.wasOut = false;
  }

  /** Moves the element along by one frame. Says so when the thing has just left the bag or just turned back. */
  step(element: HTMLElement, { isOut, isAnimated, time, delta, view, pointer, hand }: DriftFrame): 'left' | 'returned' | null {
    const { mouth, width, height } = view;
    const { thing, at, speed, phase } = this;
    const news = isOut === this.wasOut ? null : isOut ? 'left' : 'returned';
    this.wasOut = isOut;
    if (news === 'left' && this.size < SMALLEST) {
      at.x = mouth.x;
      at.y = mouth.y;
      speed.x = 0;
      speed.y = -height * 0.6;
    }
    const spot = width > height ? thing.wide : thing.tall;
    const goal = !isOut ? mouth : (hand ?? { x: spot[0] * width, y: spot[1] * height });
    const dt = Math.min(delta, LONGEST_STEP);
    if (!isAnimated) {
      at.x = goal.x;
      at.y = goal.y;
      this.size = isOut ? 1 : 0;
    } else if (isOut && hand && dt > 0) {
      for (const axis of ['x', 'y'] as const) {
        const next = damp(at[axis], hand[axis], CARRY.follow, dt);
        speed[axis] = (next - at[axis]) / dt;
        at[axis] = next;
      }
      this.size = damp(this.size, 1, GROW, dt);
    } else if (isOut) {
      for (const axis of ['x', 'y'] as const) {
        speed[axis] += (PULL[axis] * (goal[axis] - at[axis]) - 2 * Math.sqrt(PULL[axis]) * SETTLE * speed[axis]) * dt;
        at[axis] += speed[axis] * dt;
      }
      this.size = damp(this.size, 1, GROW, dt);
    } else {
      at.x = damp(at.x, goal.x, RETURN, dt);
      at.y = damp(at.y, goal.y, RETURN, dt);
      this.size = damp(this.size, 0, RETURN, dt);
    }
    this.lean = damp(this.lean, hand && isAnimated ? clamp(speed.x * CARRY.lean, -CARRY.most, CARRY.most) : 0, LEVEL, dt);
    const sway = isAnimated ? Math.sin(time * 0.9 + phase) : 0;
    const shift = isAnimated && !hand ? -PARALLAX * thing.depth * this.size : 0;
    const x = at.x + pointer.x * shift * width;
    const y = at.y + pointer.y * shift * height + sway * BOB.height * height;
    const turn = thing.turn + this.lean + sway * BOB.degrees - (1 - this.size) * TUMBLE_DEGREES;
    const scale = Math.max(SMALLEST, this.size);
    element.style.transform = `translate3d(${x.toFixed(1)}px, ${y.toFixed(1)}px, 0) rotate(${turn.toFixed(2)}deg) scale(${scale.toFixed(3)})`;
    element.style.opacity = smoothstep(this.size, 0.04, 0.3).toFixed(2);
    return news;
  }
}

/** Longest side in pixels. */
export function sideOf({ size }: Packed, { width, height }: Pick<View, 'width' | 'height'>): number {
  const side = width > height ? height : Math.min(width * TALL.width, height * TALL.height);
  return size * Math.min(side, LARGEST);
}
