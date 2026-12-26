import { useState } from 'react';
import { Link, useSearchParams } from 'react-router';
import { Gathri } from '@/components/brand/Gathri';
import { EmptyState } from '@/components/feedback/EmptyState';
import { QueryError } from '@/components/feedback/QueryError';
import { Button } from '@/components/ui/Button';
import { Sheet, SheetClose } from '@/components/ui/Sheet';
import { Skeleton } from '@/components/ui/Skeleton';
import { BRAND } from '@/constants/colours';
import { BAG_COLOURS, CITIES } from '@/constants/catalog';
import { PAGE_META, SHOP_MOMENT, pageTitle } from '@/constants/meta';
import { CORE_22L_SLUG, klubSection, productPath, ROUTES, SECTION_IDS, WAITLIST_PATH } from '@/constants/routes';
import { CategoryNav } from '@/features/catalog/components/CategoryNav';
import { ProductCard } from '@/features/catalog/components/ProductCard';
import { ShopFiltersPanel } from '@/features/catalog/components/ShopFiltersPanel';
import { CATEGORIES } from '@/features/catalog/constants';
import { filterProducts, hasActiveFilters, parseShopFilters, toShopParams, type ShopFilters } from '@/features/catalog/filters';
import { useProducts } from '@/features/catalog/useProducts';
import { DROP_COPY } from '@/features/drop/copy';
import { DropProgress } from '@/features/drop/DropProgress';
import { useDropStage } from '@/features/drop/useCurrentDrop';
import { usePageMeta } from '@/hooks/usePageMeta';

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
  const stage = useDropStage();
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
      <section className="wrap flex flex-col gap-7 pt-7">
        <nav aria-label="Breadcrumb" className="text-sm text-muted">
          <Link to={ROUTES.HOME} className="text-muted">
            Home
          </Link>{' '}
          / <span className="text-ink">Shop</span>
        </nav>
        <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
          <div className="flex items-baseline gap-4">
            <h1 className="font-display text-display-xl font-bold">{category.title}</h1>
            <span className="font-dev text-3xl text-mitti" lang="hi">
              दुकान
            </span>
          </div>
          <p className="max-w-[420px] text-[15px] leading-relaxed text-body lg:text-right">Small drops, numbered bags, and all the bits that make yours look like nobody else's.</p>
        </div>
        <CategoryNav value={filters.category} onChange={(next) => setFilters({ ...filters, category: next })} />
      </section>

      <div className="mt-3 bg-ink text-paper">
        <div className="wrap flex min-h-16 flex-wrap items-center gap-x-6 gap-y-2 py-3">
          <Gathri size={34} mood="wide" color={BRAND.HALDI} bg={BRAND.INK} />
          <span className="text-sm font-semibold">{DROP_COPY[stage].status}</span>
          {stage === 'waitlist' && (
            <Link to={WAITLIST_PATH} className="text-sm font-semibold text-haldi underline">
              Join the waitlist
            </Link>
          )}
          <DropProgress variant="dark" className="min-w-[220px] flex-1 lg:max-w-[360px]" />
          <Link to={klubSection(SECTION_IDS.KLUB_VOTE)} className="text-sm text-stone lg:ml-auto">
            Pick the Drop 002 colour. <span className="font-semibold text-haldi underline">Vote</span>
          </Link>
        </div>
      </div>

      <section className="wrap grid gap-10 pt-7 pb-24 lg:grid-cols-[250px_1fr]">
        <aside className="hidden lg:block" aria-label="Filters">
          {panel}
          <Link to={productPath(CORE_22L_SLUG)} className="mt-3 flex flex-col gap-3 rounded-card bg-haldi p-5 text-ink no-underline transition-transform hover:-translate-y-0.5">
            <Gathri size={56} mood="happy" color={BRAND.INK} bg={BRAND.HALDI} />
            <span className="font-display text-[32px] leading-none font-bold tracking-tight">Confused? Build your own.</span>
            <span className="text-sm font-semibold">Open the builder</span>
          </Link>
        </aside>

        <div className="flex flex-col gap-5">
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
              <Button variant="outline" size="sm" className="lg:hidden" onClick={() => setFilterOpen(true)}>
                Filters{chips.length > 0 && ` (${chips.length})`}
              </Button>
            </div>
          </div>

          {products.isPending && (
            <div className="grid gap-x-6 gap-y-8 sm:grid-cols-2 xl:grid-cols-3">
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
            <div className="grid gap-x-6 gap-y-8 sm:grid-cols-2 xl:grid-cols-3">
              {visible.map((product) => (
                <ProductCard key={product.id} product={product} />
              ))}
            </div>
          )}
        </div>
      </section>

      <Sheet open={isFilterOpen} onOpenChange={setFilterOpen} side="bottom" title="Filters">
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
