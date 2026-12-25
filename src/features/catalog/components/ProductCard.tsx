import { Link } from 'react-router';
import { toast } from 'sonner';
import { Gathri } from '@/components/brand/Gathri';
import { BRAND } from '@/constants/colours';
import { klubSection, productPath, SECTION_IDS, WAITLIST_PATH } from '@/constants/routes';
import { useCart } from '@/features/cart/store';
import { cn } from '@/lib/cn';
import { formatInr } from '@/lib/format';
import { BADGE_TONE_CLASS, CARD_GROUND_CLASS, STATUS_ACTION } from '../constants';
import type { Product } from '../schemas';
import { ProductVisual } from './ProductVisual';

interface ProductCardProps {
  product: Product;
  imageHeight?: 'md' | 'lg';
  visualSize?: number;
}

const IMAGE_HEIGHT = { md: 'h-[300px] sm:h-[340px]', lg: 'h-[320px] sm:h-[360px]' } as const;

function priceText(product: Product): string {
  return product.price === null ? (product.priceLabel ?? '') : formatInr(product.price);
}

/**
 * A catalogue card. Bags open the builder; small things go straight in the bag.
 * The whole picture is the link; the action button sits outside it so nothing nests.
 */
export function ProductCard({ product, imageHeight = 'lg', visualSize = 260 }: ProductCardProps) {
  const add = useCart((state) => state.add);
  const isSoldOut = product.status === 'soldOut';
  const href = product.slug ? productPath(product.slug) : null;

  function handleAction() {
    if (product.status === 'available' && product.price !== null) {
      add({ id: product.id, title: product.name, detail: product.description, price: product.price, build: null });
      toast.success(`${product.name} is in your bag.`);
      return;
    }
    toast(`We'll tell you when ${product.name} is back. Join the Klub to hear first.`);
  }

  const picture = (
    <div className={cn('relative flex items-center justify-center overflow-hidden rounded-card transition-transform duration-300 ease-(--ease-soft) group-hover:scale-[0.985]', IMAGE_HEIGHT[imageHeight], CARD_GROUND_CLASS[product.ground])}>
      <div className="transition-transform duration-500 ease-(--ease-soft) group-hover:scale-[1.03]">
        <ProductVisual visual={product.visual} size={visualSize} />
      </div>
      {product.badge && <span className={cn('absolute top-3.5 left-3.5 rounded-full px-2.5 py-1 tabular-nums text-[11px]', BADGE_TONE_CLASS[product.badge.tone])}>{product.badge.label}</span>}
      {isSoldOut && (
        <div className="absolute inset-0 flex items-center justify-center bg-paper/55">
          <div className="flex flex-col items-center gap-2 rounded-md bg-ink px-5 py-3.5 text-paper">
            <Gathri size={44} mood="sleepy" color={BRAND.PAPER} bg={BRAND.INK} />
            <span className="text-xs font-semibold">
              Sold out <span className="font-dev font-normal" lang="hi">· सो गया</span>
            </span>
          </div>
        </div>
      )}
    </div>
  );

  return (
    <article className={cn('group flex flex-col gap-2.5', product.status === 'upcoming' && 'opacity-80')}>
      {href ? (
        <Link to={href} className="rounded-card no-underline" aria-label={`${product.name}, ${priceText(product)}`}>
          {picture}
        </Link>
      ) : (
        picture
      )}
      <div className="flex items-baseline justify-between gap-2.5">
        <h3 className="text-base font-semibold">{href ? <Link to={href} className="text-ink no-underline hover:underline">{product.name}</Link> : product.name}</h3>
        <span className="tabular-nums text-[15px] font-medium whitespace-nowrap">{priceText(product)}</span>
      </div>
      <p className="-mt-1 text-sm text-muted">{product.description}</p>
      <CardAction product={product} href={href} onAction={handleAction} />
    </article>
  );
}

const ACTION_CLASS = 'mt-1 self-start text-sm font-semibold text-ink underline-offset-4 hover:underline';

function CardAction({ product, href, onAction }: { product: Product; href: string | null; onAction: () => void }) {
  if (product.status === 'klubOnly') {
    return (
      <Link to={klubSection(SECTION_IDS.KLUB_CHAPTERS)} className={ACTION_CLASS}>
        {STATUS_ACTION.klubOnly}
      </Link>
    );
  }
  if (href && product.status !== 'soldOut') {
    return (
      <Link to={href} className={ACTION_CLASS}>
        {product.status === 'waitlist' ? STATUS_ACTION.waitlist : 'Make it yours'}
      </Link>
    );
  }
  if (product.status === 'waitlist' || product.status === 'upcoming') {
    return (
      <Link to={WAITLIST_PATH} className={ACTION_CLASS}>
        {STATUS_ACTION[product.status]}
      </Link>
    );
  }
  return (
    <button type="button" onClick={onAction} className={ACTION_CLASS}>
      {STATUS_ACTION[product.status]}
    </button>
  );
}
