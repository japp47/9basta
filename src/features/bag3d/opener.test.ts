import { Opener } from './opener';

const FRAME = 1 / 60;
const run = (opener: Opener, seconds: number, isAnimated = true) => {
  for (let t = 0; t < seconds; t += FRAME) opener.step(FRAME, isAnimated);
};

describe('opening the bag', () => {
  it('runs the zip first, then drops the flap, and shuts again when let go', () => {
    const onChange = vi.fn();
    const opener = new Opener(4, onChange);
    opener.hold();
    run(opener, 0.4);
    expect(opener.zip).toBeGreaterThan(0.3);
    expect(opener.flap).toBe(0);
    run(opener, 2.4);
    expect(opener.zip).toBe(1);
    expect(opener.flap).toBeCloseTo(1, 1);
    expect(onChange).toHaveBeenLastCalledWith({ phase: 'full', bagful: 0 });
    opener.release();
    run(opener, 2);
    expect(opener.progress).toBe(0);
    expect(opener.flap).toBeCloseTo(0, 2);
    expect(onChange).toHaveBeenLastCalledWith({ phase: 'shut', bagful: 0 });
  });

  it('packs the next bagful only once it has been shut, and starts over after the last', () => {
    const opener = new Opener(2, () => undefined);
    const openAndShut = () => {
      opener.hold();
      run(opener, 2);
      const { bagful } = opener;
      opener.release();
      run(opener, 0.2);
      opener.hold();
      expect(opener.bagful).toBe(bagful);
      opener.release();
      run(opener, 2);
      return bagful;
    };
    expect([openAndShut(), openAndShut(), openAndShut()]).toEqual([0, 1, 0]);
  });

  it('is simply open or shut without motion', () => {
    const opener = new Opener(4, () => undefined);
    opener.hold();
    opener.step(FRAME, false);
    expect([opener.progress, opener.flap]).toEqual([1, 1]);
    opener.release();
    opener.step(FRAME, false);
    expect([opener.progress, opener.flap]).toEqual([0, 0]);
  });

  it('says how far along it is once per step, and moves whatever follows it', () => {
    const phases: string[] = [];
    const seen: number[] = [];
    const opener = new Opener(4, ({ phase }) => phases.push(phase));
    const stop = opener.follow(({ opener: { progress } }) => seen.push(progress));
    opener.hold();
    run(opener, 3);
    opener.release();
    run(opener, 2);
    expect(phases).toEqual(['opening', 'open', 'full', 'open', 'opening', 'shut']);
    expect(Math.max(...seen)).toBe(1);
    stop();
    const { length } = seen;
    opener.step(FRAME, true);
    expect(seen).toHaveLength(length);
  });
});
