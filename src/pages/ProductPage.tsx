import { Link, useParams } from 'react-router';
import { BagIllustration } from '@/components/brand/BagIllustration';
import { CityTag } from '@/components/brand/CityTag';
import { Gathri } from '@/components/brand/Gathri';
import { BRAND } from '@/constants/colours';
import { CITIES } from '@/constants/catalog';
import { PAGE_META } from '@/constants/meta';
import { CORE_22L_SLUG, JAALI_20L_SLUG, ROUTES } from '@/constants/routes';
import { PackIt } from '@/features/belongings/PackIt';
import { useBuildConfig } from '@/features/builder/useBuildConfig';
import { shopHref } from '@/features/catalog/filters';
import { usePageMeta } from '@/hooks/usePageMeta';
import { NotFoundPage } from './NotFoundPage';
import { BuilderPanel } from './product/BuilderPanel';
import { BuilderStage } from './product/BuilderStage';
import { JaaliPage } from './product/JaaliPage';

const FEATURES = [
  { id: 'laptop', mark: '16"', title: 'College to office', body: 'A padded sleeve for a 16-inch laptop. Opens flat at airport security, no drama.' },
  { id: 'rain', mark: '600D', title: 'Water-resistant', body: 'A water-resistant shell and taped zips for the July commute and the surprise October shower.' },
  { id: 'repair', mark: 'Free', title: 'Fixed, not replaced', body: 'Broken zip? Torn strap? Free repairs, and every part is swappable.' },
  { id: 'swap', mark: '1→6', title: 'Swap your city', body: 'Moved from Lucknow to Bengaluru? Rip off the patch, stick on the new city. Done.' },
] as const;

function Core22LPage() {
  const builder = useBuildConfig();
  usePageMeta(PAGE_META.core);

  return (
    <>
      <section className="wrap grid items-start gap-10 pt-6 pb-20 lg:grid-cols-[1.15fr_1fr] lg:gap-14">
        <div className="flex flex-col gap-3.5 lg:sticky lg:top-6">
          <nav aria-label="Breadcrumb" className="text-sm text-muted">
            <Link to={ROUTES.HOME} className="text-muted">
              Home
            </Link>{' '}
            /{' '}
            <Link to={shopHref(ROUTES.SHOP, { category: 'bags' })} className="text-muted">
              Bags
            </Link>{' '}
            / <span className="text-ink">Core 22L</span>
          </nav>
          <BuilderStage config={builder.config} />
        </div>
        <BuilderPanel builder={builder} />
      </section>

      <PackIt model={{ kind: 'core', colour: builder.config.colour, patch: builder.config.patch, name: builder.config.name, showTag: true }} />

      <section aria-labelledby="days-title" className="bg-paper/60 py-20">
        <div className="wrap flex flex-col gap-7">
          <h2 id="days-title" className="headline text-display-md">
            Built for the days that run long.
          </h2>
          <ul className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {FEATURES.map((feature) => (
              <li key={feature.id} className="flex flex-col gap-2.5 rounded-tile bg-paper p-6">
                <span className="font-display tracking-tight text-[54px] leading-none font-semibold text-mitti">{feature.mark}</span>
                <h3 className="text-base font-semibold">{feature.title}</h3>
                <p className="text-sm leading-relaxed text-body">{feature.body}</p>
              </li>
            ))}
          </ul>
          <div className="flex flex-col gap-5 rounded-tile bg-paper px-7 py-6 lg:flex-row lg:items-center">
            <h3 className="text-sm font-semibold lg:w-28">In the box</h3>
            <ul className="flex flex-wrap items-center gap-x-6 gap-y-4">
              <li className="flex items-center gap-2 text-sm">
                <BagIllustration size={64} colour={builder.config.colour} /> Your Core 22L
              </li>
              <li className="flex items-center gap-2 text-sm">
                <span className="h-[30px] w-[54px] rounded-sm border-[1.5px] border-dashed border-ink" aria-hidden="true" /> Naam patti label
              </li>
              <li className="flex items-center gap-2 text-sm">
                <CityTag city={CITIES.lko} width={28} /> Chapter tag, for Klub members
              </li>
              <li className="flex items-center gap-2 text-sm">
                <span className="flex size-10 items-center justify-center rounded-full bg-haldi">
                  <Gathri size={26} mood="happy" color={BRAND.INK} bg={BRAND.HALDI} />
                </span>
                Sticker sheet
              </li>
              <li className="flex items-center gap-2 text-sm">
                <span className="font-display tracking-tight text-3xl text-mitti">#</span> Klub number card
              </li>
            </ul>
          </div>
        </div>
      </section>
    </>
  );
}

export function ProductPage() {
  const { slug } = useParams();
  if (slug === JAALI_20L_SLUG) return <JaaliPage />;
  if (slug === CORE_22L_SLUG) return <Core22LPage />;
  return <NotFoundPage />;
}
