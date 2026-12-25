import { ADDONS, PRICES } from '@/constants/catalog';
import type { BuildConfig } from './schemas';

export interface PriceLine {
  id: string;
  label: string;
  amount: number;
}

/**
 * Preview price for a build. Display only: the server prices the real order,
 * so a tampered client total changes nothing that is charged.
 */
export function priceLines(config: BuildConfig): PriceLine[] {
  const lines: PriceLine[] = [{ id: 'bag', label: 'Core 22L', amount: PRICES.CORE_22L }];
  if (config.patch !== 'none') lines.push({ id: 'patch', label: 'City patch', amount: PRICES.CITY_PATCH });
  if (config.name) lines.push({ id: 'name', label: 'Naam patti embroidery', amount: PRICES.NAME_EMBROIDERY });
  config.addons.forEach((id) => lines.push({ id, label: ADDONS[id].label, amount: ADDONS[id].price }));
  return lines;
}

export function buildTotal(config: BuildConfig): number {
  return priceLines(config).reduce((sum, line) => sum + line.amount, 0);
}
