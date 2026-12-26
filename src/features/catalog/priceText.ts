import { formatInr } from '@/lib/format';
import type { Product } from './schemas';

export function priceText(product: Product): string {
  return product.price === null ? (product.priceLabel ?? '') : formatInr(product.price);
}
