import { Gathri } from '@/components/brand/Gathri';
import { Button } from '@/components/ui/Button';
import { ButtonLink } from '@/components/ui/ButtonLink';
import { ROUTES } from '@/constants/routes';

interface PageErrorProps {
  title: string;
  body: string;
  onRefresh: () => void;
}

/** Full-page state for a page that did not open. */
export function PageError({ title, body, onRefresh }: PageErrorProps) {
  return (
    <section className="wrap flex min-h-[70dvh] flex-col items-center justify-center gap-6 py-20 text-center">
      <Gathri size={140} mood="out" color="var(--color-ink)" bg="var(--color-cream)" />
      <h1 className="headline text-display-md">{title}</h1>
      <p className="max-w-md text-lg text-body">{body}</p>
      <div className="flex flex-wrap justify-center gap-3">
        <Button variant="ink" onClick={onRefresh}>
          Refresh the page
        </Button>
        <ButtonLink to={ROUTES.HOME} variant="outline">
          Back to the home page
        </ButtonLink>
      </div>
    </section>
  );
}
