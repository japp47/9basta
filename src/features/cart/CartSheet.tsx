import { BagIllustration } from '@/components/brand/BagIllustration';
import { Gathri } from '@/components/brand/Gathri';
import { Button } from '@/components/ui/Button';
import { ButtonLink } from '@/components/ui/ButtonLink';
import { Sheet, SheetClose } from '@/components/ui/Sheet';
import { BRAND } from '@/constants/colours';
import { PRICES } from '@/constants/catalog';
import { CORE_22L_SLUG, productPath } from '@/constants/routes';
import { formatInr } from '@/lib/format';
import { cartSubtotal, useCart } from './store';

export function CartSheet() {
  const { lines, isOpen, setOpen, remove } = useCart();
  const subtotal = cartSubtotal(lines);
  const toFreeShipping = PRICES.FREE_SHIPPING_FROM - subtotal;

  return (
    <Sheet open={isOpen} onOpenChange={setOpen} title="Your bag" description="Items you have added, and the subtotal.">
      <header className="flex items-center justify-between border-b border-line px-6 py-4">
        <h2 className="font-display text-display-sm font-bold">Your bag</h2>
        <SheetClose className="flex size-11 items-center justify-center rounded-full hover:bg-chalk" aria-label="Close bag">
          <span aria-hidden="true" className="text-2xl leading-none">×</span>
        </SheetClose>
      </header>

      {lines.length === 0 ? (
        <div className="flex flex-1 flex-col items-center justify-center gap-4 px-6 text-center">
          <Gathri size={84} mood="sleepy" color={BRAND.INK} bg={BRAND.PAPER} />
          <p className="font-semibold">Your bag is empty.</p>
          <p className="text-sm text-body">Start with the Core 22L. Pick a colour, a city and your name.</p>
          <ButtonLink to={productPath(CORE_22L_SLUG)} variant="primary" onClick={() => setOpen(false)}>
            Build your Core 22L
          </ButtonLink>
        </div>
      ) : (
        <>
          <ul className="flex flex-1 flex-col gap-4 overflow-y-auto px-6 py-5">
            {lines.map((line) => (
              <li key={line.id} className="flex items-center gap-4 rounded-card bg-chalk p-3">
                <div className="flex size-20 shrink-0 items-center justify-center rounded-md bg-paper">
                  {line.build ? <BagIllustration size={66} colour={line.build.colour} patch={line.build.patch} /> : <Gathri size={44} color={BRAND.INK} bg={BRAND.PAPER} />}
                </div>
                <div className="flex flex-1 flex-col gap-0.5">
                  <span className="font-semibold">{line.title}</span>
                  <span className="text-sm text-muted">{line.detail}</span>
                  <span className="tabular-nums text-sm">
                    {formatInr(line.price)}
                    {line.quantity > 1 && ` × ${line.quantity}`}
                  </span>
                </div>
                <Button variant="ghost" size="sm" onClick={() => remove(line.id)} aria-label={`Remove ${line.title}`}>
                  Remove
                </Button>
              </li>
            ))}
          </ul>
          <footer className="flex flex-col gap-3 border-t border-line px-6 py-5">
            <p className="text-sm text-body">{toFreeShipping > 0 ? `Add ${formatInr(toFreeShipping)} more for free shipping.` : 'Free shipping on this order.'}</p>
            <div className="flex items-baseline justify-between">
              <span className="font-semibold">Subtotal</span>
              <span className="tabular-nums text-xl font-medium">{formatInr(subtotal)}</span>
            </div>
            <Button variant="primary" size="lg" disabled aria-describedby="checkout-note">
              Check out
            </Button>
            <p id="checkout-note" className="text-xs text-muted">
              Payments (UPI, cards, COD) connect when the store backend goes live.
            </p>
          </footer>
        </>
      )}
    </Sheet>
  );
}
