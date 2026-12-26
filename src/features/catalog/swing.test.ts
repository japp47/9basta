import { Swing } from './swing';

const run = (swing: Swing, seconds: number) => {
  let widest = 0;
  for (let t = 0; t < seconds; t += 1 / 60) {
    swing.step(1 / 60);
    widest = Math.max(widest, Math.abs(swing.angle));
  }
  return widest;
};

describe('a bag on a hook', () => {
  it('swings both ways when pushed, then hangs still again', () => {
    const swing = new Swing();
    swing.push(2);
    run(swing, 0.3);
    expect(swing.angle).toBeGreaterThan(0.1);
    run(swing, 0.75);
    expect(swing.angle).toBeLessThan(0);
    run(swing, 14);
    expect(swing.isStill).toBe(true);
    expect(swing.angle).toBe(0);
  });

  it('never swings over the top, however hard it is pushed', () => {
    const swing = new Swing();
    for (let i = 0; i < 20; i += 1) swing.push(9);
    expect(run(swing, 3)).toBeLessThanOrEqual(0.75);
  });

  it('follows the hand and swings back when let go', () => {
    const swing = new Swing();
    swing.hold(0.5);
    run(swing, 1);
    expect(swing.angle).toBeCloseTo(0.5, 1);
    swing.letGo();
    run(swing, 0.7);
    expect(swing.angle).toBeLessThan(0);
  });
});
