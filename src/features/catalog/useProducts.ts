import { useQuery, type UseQueryResult } from '@tanstack/react-query';
import { fetchProducts } from './api';
import { catalogKeys } from './queryKeys';
import type { Product } from './schemas';

export function useProducts(): UseQueryResult<Product[]> {
  return useQuery({ queryKey: catalogKeys.products(), queryFn: ({ signal }) => fetchProducts(signal) });
}
