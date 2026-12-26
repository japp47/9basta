import { Drift, type DriftFrame, type Packed } from './drift';
import { BAGFULS } from './bagfuls';
import { CREDITS } from './credits';
import { PLACES, type PlaceId } from './places';
import type { ThingId } from './things';

const FRAME = 1 / 60;
const at = (element: HTMLElement) => (/translate3d\(([-\d.]+)px, ([-\d.]+)px/.exec(element.style.transform) ?? []).slice(1).map(Number);

function packed(id: ThingId): Packed {
  const thing = BAGFULS.flatMap(({ things }) => things).find((one) => one.id === id);
  if (!thing) throw new Error(`${id} is not packed`);
  return thing;
}

function fly(isOut: boolean, seconds: number, drift: Drift, element: HTMLElement, more: Partial<DriftFrame> = {}) {
  const news: string[] = [];
  const view = { width: 1440, height: 800, mouth: { x: 0, y: -80 } };
  for (let t = 0; t < seconds; t += FRAME) {
    const said = drift.step(element, { isOut, isAnimated: true, time: 0, delta: FRAME, view, pointer: { x: 0, y: 0 }, ...more });
    if (said) news.push(said);
  }
  return news;
}

describe('what comes out of the bag', () => {
  it('packs four different things for every kind of day', () => {
    for (const { things } of BAGFULS) expect(new Set(things.map(({ id }) => id)).size).toBe(4);
  });

  it('loads places from Unsplash itself, in black and white, and links back to each photographer', () => {
    for (const id of Object.keys(PLACES) as PlaceId[]) {
      for (const address of Object.values(PLACES[id])) {
        const { host, searchParams } = new URL(address);
        expect(host).toBe('images.unsplash.com');
        expect(searchParams.get('sat')).toBe('-100');
        expect(searchParams.get('ixid')).toBeTruthy();
      }
      expect(CREDITS[id].byUrl).toMatch(/^https:\/\/unsplash\.com\/@.+utm_source=/);
    }
  });

  it('flies a thing out to its spot and back into the bag', () => {
    const thing = packed('laptop');
    const drift = new Drift(thing, 0);
    const element = document.createElement('span');
    expect(fly(true, 3, drift, element)).toEqual(['left']);
    const [x, y] = at(element);
    expect(x).toBeCloseTo(thing.wide[0] * 1440, -1);
    expect(y).toBeCloseTo(thing.wide[1] * 800, -1);
    expect(Number(element.style.opacity)).toBe(1);
    expect(fly(false, 1, drift, element)).toEqual(['returned']);
    expect(at(element)[1]).toBeCloseTo(-80, 0);
    expect(Number(element.style.opacity)).toBe(0);
  });

  it('is simply there without motion', () => {
    const thing = packed('tiffin');
    const element = document.createElement('span');
    fly(true, FRAME / 2, new Drift(thing, 0), element, { isAnimated: false });
    expect(at(element)[0]).toBeCloseTo(thing.wide[0] * 1440, 0);
  });
});
