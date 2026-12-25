import { Bell } from './bell';
import { Turn } from './turn';

const FRAME = 1 / 60;
const settle = (turn: Turn): number => Array.from({ length: 240 }, () => turn.step(FRAME)).at(-1) ?? NaN;

describe('Turn', () => {
  it('follows a drag, then comes back to face you the short way', () => {
    const turn = new Turn();
    turn.grab(0);
    turn.drag(100, 200);
    expect(settle(turn)).toBeGreaterThan(2);
    turn.release();
    expect(settle(turn) % (Math.PI * 2)).toBeCloseTo(0, 2);
    expect(turn.isDragging).toBe(false);
  });

  it('ignores a move that never started as a drag', () => {
    const turn = new Turn();
    turn.drag(100, 200);
    expect(settle(turn)).toBe(0);
  });
});

describe('Bell', () => {
  it('counts hits, and skips straight to the end when nothing may move', () => {
    const bell = new Bell();
    expect(bell.since()).toBe(Infinity);
    bell.ring();
    expect(bell.since()).toBeLessThan(1);
    bell.ring(true);
    expect(bell.since()).toBe(Infinity);
    expect(bell.count).toBe(2);
  });
});
