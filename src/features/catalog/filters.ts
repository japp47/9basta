import { z } from 'zod';
import { BAG_COLOUR_IDS, CITY_IDS, type BagColourId, type CityId } from '@/constants/catalog';
import { CATEGORY_IDS, SHOP_PARAM, SIZE_IDS, type CategoryId, type SizeId } from './constants';
import type { Product } from './schemas';

export interface ShopFilters {
  category: CategoryId;
  colour: BagColourId | null;
  size: SizeId | null;
  cities: CityId[];
  hideSoldOut: boolean;
}

const CategoryParam = z.enum(CATEGORY_IDS).catch('all');
const ColourParam = z.enum(BAG_COLOUR_IDS).nullable().catch(null);
const SizeParam = z.enum(SIZE_IDS).nullable().catch(null);
const CityParam = z.enum(CITY_IDS);

/** URL → filters. Unknown or tampered values fall back to "no filter" instead of breaking the page. */
export function parseShopFilters(params: URLSearchParams): ShopFilters {
  return {
    category: CategoryParam.parse(params.get(SHOP_PARAM.CATEGORY) ?? 'all'),
    colour: ColourParam.parse(params.get(SHOP_PARAM.COLOUR)),
    size: SizeParam.parse(params.get(SHOP_PARAM.SIZE)),
    cities: params.getAll(SHOP_PARAM.CITY).flatMap((value) => {
      const parsed = CityParam.safeParse(value);
      return parsed.success ? [parsed.data] : [];
    }),
    hideSoldOut: params.get(SHOP_PARAM.HIDE_SOLD_OUT) === '1',
  };
}

/** Filters → URL, leaving out defaults so links stay short. */
export function toShopParams(filters: ShopFilters): URLSearchParams {
  const params = new URLSearchParams();
  if (filters.category !== 'all') params.set(SHOP_PARAM.CATEGORY, filters.category);
  if (filters.colour) params.set(SHOP_PARAM.COLOUR, filters.colour);
  if (filters.size) params.set(SHOP_PARAM.SIZE, filters.size);
  filters.cities.forEach((city) => params.append(SHOP_PARAM.CITY, city));
  if (filters.hideSoldOut) params.set(SHOP_PARAM.HIDE_SOLD_OUT, '1');
  return params;
}

export function hasActiveFilters(filters: ShopFilters): boolean {
  return Boolean(filters.colour || filters.size || filters.cities.length || filters.hideSoldOut);
}

export function filterProducts(products: Product[], filters: ShopFilters): Product[] {
  return products.filter((product) => {
    if (filters.category !== 'all' && product.category !== filters.category) return false;
    if (filters.hideSoldOut && product.status === 'soldOut') return false;
    if (filters.colour && product.colour !== filters.colour) return false;
    if (filters.size && product.size !== filters.size) return false;
    if (filters.cities.length && !filters.cities.some((city) => product.cities.includes(city))) return false;
    return true;
  });
}

export function shopHref(path: string, partial: Partial<ShopFilters>): string {
  const params = toShopParams({ category: 'all', colour: null, size: null, cities: [], hideSoldOut: false, ...partial });
  const query = params.toString();
  return query ? `${path}?${query}` : path;
}
