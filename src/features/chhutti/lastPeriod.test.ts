import { LastPeriod, TILL_BELL, type Period } from './lastPeriod';

const FRAME = 1 / 60;
function start() {
  const hits: number[] = [];
  const periods: Period[] = [];
  let now = 0;
  const last = new LastPeriod(
    () => hits.push(now),
    (period) => periods.push(period),
  );
  const run = (seconds: number, isAnimated = true) => {
    for (let t = 0; t < seconds; t += FRAME) {
      now += FRAME;
      last.tick(FRAME, isAnimated);
    }
  };
  return { last, hits, periods, run };
}

describe('the last period', () => {
  it('rings the bell when it has been held long enough, and the drumming gets faster on the way', () => {
    const { last, hits, periods, run } = start();
    last.hold();
    run(TILL_BELL - 0.1);
    expect(periods).toEqual(['waiting']);
    const early = hits.filter((at) => at < 1).length;
    const late = hits.filter((at) => at > TILL_BELL - 1.1).length;
    expect(late).toBeGreaterThan(early * 2);
    expect(last.seconds).toBeGreaterThan(55);
    run(0.3);
    expect(periods).toEqual(['waiting', 'bell']);
  });

  it('goes back to class when let go, without a bell if it was too soon', () => {
    const { last, periods, run } = start();
    last.hold();
    run(1);
    last.release();
    run(1);
    expect(periods).toEqual(['waiting', 'class']);
    expect(last.isAtRest).toBe(true);
    expect(last.seconds).toBe(0);
  });

  it('rings at once without motion', () => {
    const { last, periods, run } = start();
    last.hold();
    run(FRAME / 2, false);
    expect(periods).toEqual(['waiting', 'bell']);
  });
});
