/** Shared by the button (DOM) and the scene (WebGL): when the bell was last hit, and how many times. */
export class Bell {
  private hitAt = -Infinity;
  private hits = 0;

  /** Rings the bell. `settled` skips the motion, for reduced motion: everything is simply where it ends up. */
  ring(settled = false): void {
    this.hits += 1;
    this.hitAt = settled ? -Infinity : performance.now();
  }

  get count(): number {
    return this.hits;
  }

  /** Seconds since the last hit. Infinity when it has settled or was never hit. */
  since(): number {
    return (performance.now() - this.hitAt) / 1000;
  }
}
