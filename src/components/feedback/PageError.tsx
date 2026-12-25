import { BRAND } from '@/constants/colours';
import { Gathri } from '@/components/brand/Gathri';
import { ButtonLink } from '@/components/ui/ButtonLink';
import { ROUTES } from '@/constants/routes';

interface PageErrorProps {
  title: string;
  body: string;
}

/** Full-page state for route errors and 404s. */
export function PageError({ title, body }: PageErrorProps) {
  return (
    <section className="wrap flex min-h-[70dvh] flex-col items-center justify-center gap-6 py-20 text-center">
      <Gathri size={140} mood="out" color={BRAND.INK} bg={BRAND.HALDI} />
      <h1 className="font-display text-display-lg font-bold">{title}</h1>
      <p className="max-w-md text-lg text-body">{body}</p>
      <ButtonLink to={ROUTES.HOME} variant="ink">
        Back to the home page
      </ButtonLink>
    </section>
  );
}
