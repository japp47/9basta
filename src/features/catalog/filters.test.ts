import { SAMPLE_PRODUCTS } from '@/mocks/sampleSeed';
import { filterProducts, parseShopFilters, shopHref, toShopParams } from './filters';

describe('shop filters', () => {
  it('ignores unknown values instead of breaking the page', () => {
    expect(parseShopFilters(new URLSearchParams('category=weapons&colour=violet&size=99L&city=nyc&city=lko'))).toEqual({
      category: 'all',
      colour: null,
      size: null,
      cities: ['lko'],
      hideSoldOut: false,
    });
  });

  it('round-trips through the URL and leaves defaults out', () => {
    const filters = parseShopFilters(new URLSearchParams('category=bags&colour=ink&instock=1'));
    expect(parseShopFilters(toShopParams(filters))).toEqual(filters);
    expect(shopHref('/shop', {})).toBe('/shop');
  });

  it('narrows products by every active filter', () => {
    const inkBags = filterProducts(SAMPLE_PRODUCTS, { category: 'bags', colour: 'ink', size: null, cities: [], hideSoldOut: false });
    expect(inkBags.length).toBeGreaterThan(0);
    expect(inkBags.every((product) => product.category === 'bags' && product.colour === 'ink')).toBe(true);
    const inStock = filterProducts(SAMPLE_PRODUCTS, { category: 'all', colour: null, size: null, cities: [], hideSoldOut: true });
    expect(inStock.some((product) => product.status === 'soldOut')).toBe(false);
  });
});
