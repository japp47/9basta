import { QueryError } from '@/components/feedback/QueryError';
import { Skeleton } from '@/components/ui/Skeleton';
import { TextLink } from '@/components/ui/TextLink';
import { ROUTES } from '@/constants/routes';
import { ProductCard } from '@/features/catalog/components/ProductCard';
import { shopHref } from '@/features/catalog/filters';
import { useProducts } from '@/features/catalog/useProducts';

const SKELETONS = ['a', 'b', 'c', 'd'] as const;

export function DropProducts() {
  const products = useProducts();
  const bags = products.data?.filter((product) => product.category === 'bags' && product.status === 'available') ?? [];

  return (
    <section aria-labelledby="drop-title" className="wrap pb-24">
      <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
        <div className="flex max-w-2xl flex-col gap-3">
          <h2 id="drop-title" className="font-display text-display-md font-bold">
            Four colours. Pick your mood.
          </h2>
          <p className="text-lg text-body">Every Core 22L is numbered 001 to 300. When the last one goes, that colour goes into the archive.</p>
        </div>
        <TextLink to={shopHref(ROUTES.SHOP, { category: 'bags' })}>See every bag</TextLink>
      </div>
      {products.isPending && (
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {SKELETONS.map((key) => (
            <Skeleton key={key} className="h-[420px]" />
          ))}
        </div>
      )}
      {products.isError && <QueryError error={products.error} onRetry={() => void products.refetch()} title="Bags did not load" />}
      {products.isSuccess && (
        <div className="grid gap-x-5 gap-y-8 sm:grid-cols-2 lg:grid-cols-4">
          {bags.map((product) => (
            <ProductCard key={product.id} product={product} imageHeight="md" visualSize={250} />
          ))}
        </div>
      )}
    </section>
  );
}
