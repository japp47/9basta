import { Beat, TEMPO } from './beat';
import { HOUSE_IDS } from './constants';

const BAR = (60 / TEMPO.BPM) * 4;

/** A beat on a clock the test turns by hand. */
function setUp() {
  let now = 0;
  const onDrop = vi.fn();
  const beat = new Beat(onDrop, () => now);
  const play = (seconds: number) => {
    const end = now + seconds;
    while (now < end) {
      now += 0.03;
      beat.tick();
    }
  };
  return { beat, onDrop, play };
}

describe('Beat', () => {
  beforeEach(() => void vi.useFakeTimers());
  afterEach(() => void vi.useRealTimers());

  it('starts with the first house and ends with the last', () => {
    const { beat } = setUp();
    beat.toggle('chai');
    expect(beat.snapshot()).toEqual({ phase: 'building', houses: ['chai'] });
    beat.toggle('chai');
    expect(beat.snapshot()).toEqual({ phase: 'off', houses: [] });
    expect(vi.getTimerCount()).toBe(0);
  });

  it('never drops without the whole class', () => {
    const { beat, onDrop, play } = setUp();
    HOUSE_IDS.slice(1).forEach((id) => beat.toggle(id));
    play(BAR * 6);
    expect(beat.snapshot().phase).toBe('building');
    expect(onDrop).not.toHaveBeenCalled();
  });

  it('goes quiet once every house is in, then drops exactly once', () => {
    const { beat, onDrop, play } = setUp();
    HOUSE_IDS.forEach((id) => beat.toggle(id));
    play(BAR * 1.2);
    expect(beat.snapshot().phase).toBe('hush');
    expect(beat.pulse()).toBe(0);
    play(3);
    expect(beat.snapshot().phase).toBe('drop');
    expect(beat.sinceDrop()).toBeGreaterThan(0);
    play(BAR * 3);
    expect(onDrop).toHaveBeenCalledOnce();
  });

  it('gives the lights a pulse between 0 and 1', () => {
    const { beat, play } = setUp();
    expect(beat.pulse()).toBe(0);
    beat.toggle('rocket');
    for (let i = 0; i < 40; i++) {
      play(0.03);
      expect(beat.pulse()).toBeGreaterThanOrEqual(0);
      expect(beat.pulse()).toBeLessThanOrEqual(1);
    }
  });

  it('moves only the houses that are playing, each to its own drum', () => {
    const { beat, play } = setUp();
    expect(beat.step()).toBe(-1);
    beat.toggle('auto');
    const jumps = Array.from({ length: 60 }, () => {
      play(0.03);
      return beat.bounce('auto');
    });
    expect(Math.max(...jumps)).toBeGreaterThan(0.8);
    expect(Math.min(...jumps)).toBe(0);
    expect(beat.bounce('rocket')).toBe(0);
    expect(beat.step()).toBeGreaterThanOrEqual(0);
  });

  it('can bring in everyone who is missing', () => {
    const { beat } = setUp();
    beat.toggle('patang');
    beat.fill();
    expect(beat.snapshot().houses).toEqual(HOUSE_IDS);
    beat.stop();
    expect(beat.snapshot().phase).toBe('off');
  });
});
