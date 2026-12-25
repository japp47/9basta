import { PRICES } from '@/constants/catalog';
import { parseBuildParams, toBuildParams } from './buildParams';
import { buildTotal } from './pricing';
import { DEFAULT_BUILD, type BuildConfig } from './schemas';

describe('build links', () => {
  it('round-trips a build through the URL', () => {
    const build: BuildConfig = { colour: 'neem', patch: 'blr', name: 'KAVYA', addons: ['shift'] };
    expect(parseBuildParams(toBuildParams(build))).toEqual(build);
  });

  it('keeps an empty add-on list distinct from "no add-on param"', () => {
    const build: BuildConfig = { ...DEFAULT_BUILD, addons: [] };
    expect(parseBuildParams(toBuildParams(build)).addons).toEqual([]);
    expect(parseBuildParams(new URLSearchParams()).addons).toEqual(DEFAULT_BUILD.addons);
  });

  it('falls back field by field when a shared link is tampered with', () => {
    const params = new URLSearchParams('colour=violet&patch=xyz&addon=tech&addon=jetpack&addon=tech');
    expect(parseBuildParams(params)).toEqual({ ...DEFAULT_BUILD, addons: ['tech'] });
  });

  it('cleans the embroidery to what the workshop can stitch', () => {
    const name = parseBuildParams(new URLSearchParams({ name: '<b>aarti</b> 2025 extra long name' })).name;
    expect(name).toMatch(/^[A-Z0-9 ]{0,14}$/);
    expect(name.startsWith('BAARTI')).toBe(true);
  });
});

describe('build price', () => {
  it('adds the patch, the name and each add-on to the bag', () => {
    const bagOnly: BuildConfig = { colour: 'ink', patch: 'none', name: '', addons: [] };
    expect(buildTotal(bagOnly)).toBe(PRICES.CORE_22L);
    expect(buildTotal({ ...bagOnly, patch: 'lko', name: 'FAIZ' })).toBe(PRICES.CORE_22L + PRICES.CITY_PATCH + PRICES.NAME_EMBROIDERY);
  });
});
