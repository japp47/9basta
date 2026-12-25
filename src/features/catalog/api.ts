import { apiRequest } from '@/api/client';
import { ENDPOINTS } from '@/api/endpoints';
import { ProductListSchema, type Product } from './schemas';

export function fetchProducts(signal?: AbortSignal): Promise<Product[]> {
  return apiRequest(ENDPOINTS.PRODUCTS, ProductListSchema, { signal });
}
