import { useState } from 'react';
import { Link, useSearchParams } from 'react-router';
import { EmptyState } from '@/components/feedback/EmptyState';
import { QueryError } from '@/components/feedback/QueryError';
import { Button } from '@/components/ui/Button';
import { Sheet, SheetClose } from '@/components/ui/Sheet';
import { Skeleton } from '@/components/ui/Skeleton';
import { BAG_COLOURS, CITIES } from '@/constants/catalog';
import { PAGE_META, SHOP_MOMENT, pageTitle } from '@/constants/meta';
import { CORE_22L_SLUG, productPath } from '@/constants/routes';
import { CreditList } from '@/features/belongings/CreditList';
import { CategoryNav } from '@/features/catalog/components/CategoryNav';
import { HookRail } from '@/features/catalog/components/HookRail';
import { ProductCard } from '@/features/catalog/components/ProductCard';
import { ShopFiltersPanel } from '@/features/catalog/components/ShopFiltersPanel';
import { CATEGORIES } from '@/features/catalog/constants';
import { filterProducts, hasActiveFilters, parseShopFilters, toShopParams, type ShopFilters } from '@/features/catalog/filters';
import { useProducts } from '@/features/catalog/useProducts';
import { usePageMeta } from '@/hooks/usePageMeta';

const SHOP_PHOTOS = ['wall', 'hook'] as const;
const SKELETONS = ['a', 'b', 'c', 'd', 'e', 'f'] as const;

function activeChips(filters: ShopFilters): Array<{ key: string; label: string; next: ShopFilters }> {
  const chips: Array<{ key: string; label: string; next: ShopFilters }> = [];
  if (filters.colour) chips.push({ key: 'colour', label: BAG_COLOURS[filters.colour].label, next: { ...filters, colour: null } });
  if (filters.size) chips.push({ key: 'size', label: filters.size, next: { ...filters, size: null } });
  filters.cities.forEach((city) => chips.push({ key: city, label: CITIES[city].name, next: { ...filters, cities: filters.cities.filter((id) => id !== city) } }));
  if (filters.hideSoldOut) chips.push({ key: 'stock', label: 'In stock', next: { ...filters, hideSoldOut: false } });
  return chips;
}

export function ShopPage() {
  const [params, setParams] = useSearchParams();
  const filters = parseShopFilters(params);
  const products = useProducts();
  const [isFilterOpen, setFilterOpen] = useState(false);
  const category = CATEGORIES[filters.category];
  usePageMeta({ title: pageTitle(category.title, SHOP_MOMENT), description: PAGE_META.shop.description });

  const setFilters = (next: ShopFilters) => setParams(toShopParams(next), { preventScrollReset: true });
  const clear = () => setFilters({ category: filters.category, colour: null, size: null, cities: [], hideSoldOut: false });
  const visible = products.data ? filterProducts(products.data, filters) : [];
  const chips = activeChips(filters);
  const panel = <ShopFiltersPanel filters={filters} onChange={setFilters} onClear={clear} />;

  return (
    <>
      <HookRail title={category.title} bags={products.data?.filter((product) => product.category === 'bags') ?? (products.isError ? [] : undefined)} />

      <section aria-label="Everything in the shop" className="wrap pt-10 pb-24 lg:pt-14">
        <CategoryNav value={filters.category} onChange={(next) => setFilters({ ...filters, category: next })} />
        <div className="mt-8 flex flex-col gap-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <p className="text-sm text-muted" aria-live="polite">
              {products.isSuccess ? `${visible.length} ${visible.length === 1 ? 'item' : 'items'}` : 'Loading items'}
            </p>
            <div className="flex flex-wrap items-center gap-2">
              {chips.map((chip) => (
                <button key={chip.key} type="button" onClick={() => setFilters(chip.next)} className="rounded-full border-[1.5px] border-line-strong px-3.5 py-1.5 text-sm hover:border-ink" aria-label={`Remove filter ${chip.label}`}>
                  {chip.label} <span aria-hidden="true">×</span>
                </button>
              ))}
              <Button variant="outline" size="sm" onClick={() => setFilterOpen(true)}>
                Filters{chips.length > 0 && ` (${chips.length})`}
              </Button>
            </div>
          </div>

          {products.isPending && (
            <div className="grid gap-x-6 gap-y-10 sm:grid-cols-2 lg:grid-cols-3">
              {SKELETONS.map((key) => (
                <Skeleton key={key} className="h-[440px]" />
              ))}
            </div>
          )}
          {products.isError && <QueryError error={products.error} onRetry={() => void products.refetch()} title="The shop did not load" />}
          {products.isSuccess && visible.length === 0 && (
            <EmptyState
              title="Nothing matches"
              body={hasActiveFilters(filters) ? 'No items match these filters. Clear one to see more.' : 'Nothing here yet.'}
              action={
                hasActiveFilters(filters) ? (
                  <Button variant="ink" onClick={clear}>
                    Clear filters
                  </Button>
                ) : undefined
              }
            />
          )}
          {products.isSuccess && visible.length > 0 && (
            <div className="grid gap-x-6 gap-y-10 sm:grid-cols-2 lg:grid-cols-3">
              {visible.map((product) => (
                <ProductCard key={product.id} product={product} />
              ))}
            </div>
          )}
        </div>
        <Link data-ground="bright" to={productPath(CORE_22L_SLUG)} className="group mt-14 flex flex-wrap items-center justify-between gap-6 rounded-stage bg-haldi p-7 text-ink no-underline lg:p-10 dark:bg-lamp">
          <span className="headline text-display-md">Can&apos;t decide? Design your own.</span>
          <span className="font-semibold underline underline-offset-4">Open the builder</span>
        </Link>
        <CreditList photos={SHOP_PHOTOS} className="mt-8 text-muted" />
      </section>

      <Sheet open={isFilterOpen} onOpenChange={setFilterOpen} side="right" title="Filters">
        <div className="flex-1 overflow-y-auto px-5 pt-5">{panel}</div>
        <div className="border-t border-line p-4">
          <SheetClose asChild>
            <Button variant="ink" className="w-full">
              Show {visible.length} {visible.length === 1 ? 'item' : 'items'}
            </Button>
          </SheetClose>
        </div>
      </Sheet>
    </>
  );
}
