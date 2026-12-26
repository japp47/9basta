import { MOTION, VIEW_YAW, type ViewId } from './constants';

const TURN = Math.PI * 2;

/** The equivalent of `angle` closest to `from`, so a preset never spins the bag a full extra turn. */
export function nearestAngle(from: number, angle: number): number {
  const delta = ((((angle - from) % TURN) + TURN * 1.5) % TURN) - Math.PI;
  return from + delta;
}

/** 0–359 degrees, for the slider value read out to screen readers. */
export function toDegrees(angle: number): number {
  return Math.round((((angle % TURN) + TURN) % TURN) * (180 / Math.PI)) % 360;
}

/**
 * Turning state shared by DOM input (drag, keys, view buttons) and the render loop.
 * Mutable on purpose and never rendered: it changes every frame.
 */
export class Turntable {
  yaw: number;
  target: number;
  private dragging = false;
  private sway: boolean;
  /** Faces you while the bag is held open, then goes back to what it was doing. */
  private isHeldOpen = false;
  private readonly home: number;
  private swayTime = 0;

  constructor(view: ViewId, sway: boolean) {
    this.yaw = VIEW_YAW[view];
    this.target = VIEW_YAW[view];
    this.home = VIEW_YAW[view];
    this.sway = sway;
  }

  /** Eases toward the target; call once per frame. Returns the new yaw. */
  step(delta: number, ambient: boolean): number {
    if (this.isHeldOpen) {
      if (!this.dragging) this.target = nearestAngle(this.yaw, MOTION.OPEN_YAW);
    } else if (ambient && !this.dragging && this.sway) {
      this.swayTime += delta;
      this.target = this.home + Math.sin(this.swayTime * MOTION.SWAY_SPEED) * MOTION.SWAY_ANGLE;
    }
    this.yaw += (this.target - this.yaw) * (1 - Math.exp(-MOTION.TURN_DAMPING * delta));
    return this.yaw;
  }

  holdOpen(isOpen: boolean): void {
    this.isHeldOpen = isOpen;
  }

  startDrag(): void {
    this.dragging = true;
    this.sway = false;
  }

  dragBy(pixels: number, width: number): void {
    this.target += (pixels / Math.max(width, 1)) * MOTION.DRAG_SPEED;
  }

  endDrag(snapTo?: ViewId): void {
    this.dragging = false;
    if (snapTo) this.target = nearestAngle(this.yaw, VIEW_YAW[snapTo]);
  }

  turnBy(angle: number): void {
    this.sway = false;
    this.target += angle;
  }

  turnTo(view: ViewId): void {
    this.sway = false;
    this.target = nearestAngle(this.yaw, VIEW_YAW[view]);
  }
}

/** A damped pendulum for the hanging city tag. It answers the bag turning, then settles. */
export class Pendulum {
  angle = 0.15;
  private velocity = 0;
  private lastYaw: number | null = null;
  private pendingKick = 0;

  kick(amount: number): void {
    this.pendingKick += amount;
  }

  step(delta: number, yaw: number, time: number, ambient: boolean): number {
    const dt = Math.min(delta, 1 / 30);
    const yawVelocity = this.lastYaw === null ? 0 : (yaw - this.lastYaw) / Math.max(dt, 1e-4);
    this.lastYaw = yaw;
    this.velocity += this.pendingKick;
    this.pendingKick = 0;
    const idle = ambient ? Math.sin(time * 2.2) * MOTION.TAG_IDLE_AMPLITUDE * MOTION.TAG_STIFFNESS : 0;
    const accel = -MOTION.TAG_STIFFNESS * this.angle - MOTION.TAG_DAMPING * this.velocity - yawVelocity * MOTION.TAG_TURN_COUPLING + idle;
    this.velocity += accel * dt;
    this.angle += this.velocity * dt;
    return this.angle;
  }
}

/** The one orchestrated moment: the bag drops in and lands with a small overshoot. */
export class Entrance {
  private start: number | null = null;
  done: boolean;

  constructor(enabled: boolean) {
    this.done = !enabled;
  }

  /** Returns the y offset for this frame, and whether it just landed. */
  step(time: number): { offset: number; landed: boolean } {
    if (this.done) return { offset: 0, landed: false };
    this.start ??= time;
    const p = Math.min(1, (time - this.start) / MOTION.ENTRANCE_SECONDS);
    const back = 1 + 2.2 * Math.pow(p - 1, 3) + 1.2 * Math.pow(p - 1, 2);
    if (p >= 1) {
      this.done = true;
      return { offset: 0, landed: true };
    }
    return { offset: (1 - back) * MOTION.ENTRANCE_DROP, landed: false };
  }
}

/** A charm pressed into the bag: it comes from in front, grows, and lands with a small overshoot. */
export class Pop {
  private progress: number;

  constructor(animate: boolean) {
    this.progress = animate ? 0 : 1;
  }

  step(delta: number): { scale: number; away: number } {
    this.progress = Math.min(1, this.progress + delta / MOTION.POP_SECONDS);
    const left = this.progress - 1;
    const back = 1 + 2.7 * left ** 3 + 1.7 * left ** 2;
    return { scale: Math.max(0.001, back), away: left ** 2 * MOTION.POP_DISTANCE };
  }
}
