import { Link } from 'react-router';
import { HandNote } from '@/components/brand/HandNote';
import { CORE_22L_SLUG, productPath } from '@/constants/routes';
import { BUILD_PARAM } from '@/features/builder/buildParams';
import { ProductVisual } from '@/features/catalog/components/ProductVisual';
import { jaaliHref } from '@/features/catalog/jaaliLink';
import type { ProductVisual as Visual } from '@/features/catalog/schemas';
import { cn } from '@/lib/cn';

interface Scene {
  id: string;
  title: string;
  /** The same moment in Hindi, set big behind the bag. */
  dev: string;
  line: string;
  note: string;
  visual: Extract<Visual, { kind: 'jaali' | 'bag' }>;
  ground: string;
  ink: string;
}

const SCENES: readonly Scene[] = [
  { id: 'college', title: '8 am lecture', dev: 'कॉलेज', line: 'Laptop, notes, charger and the canteen samosa you will regret.', note: 'attendance: present', visual: { kind: 'jaali', colour: 'midnight', charms: ['chai', 'rocket'] }, ground: 'bg-grad-haldi', ink: 'text-ink' },
  { id: 'office', title: 'Office commute', dev: 'दफ़्तर', line: 'Survives the metro, looks sorted in the 11 am meeting.', note: 'very professional', visual: { kind: 'bag', colour: 'stone', patch: 'bom', showTag: false }, ground: 'bg-grad-neel', ink: 'text-paper' },
  { id: 'home', title: 'Ghar wapsi', dev: 'घर', line: 'Sleeper class, fourteen hours, and the laddoos on the way back.', note: 'mummy approved', visual: { kind: 'jaali', colour: 'sandstone', charms: ['train', 'patang', 'kamal'] }, ground: 'bg-grad-mitti', ink: 'text-paper' },
  { id: 'weekend', title: 'Weekend scene', dev: 'वीकेंड', line: 'Chai tapri at six, trek at seven. Same bag, no change of plans.', note: 'dust? hides it', visual: { kind: 'bag', colour: 'ink', patch: 'blr', showTag: false }, ground: 'bg-grad-neem', ink: 'text-paper' },
];

/** Opens the bag in the picture, set up the same way. */
function sceneHref({ visual }: Scene): string {
  if (visual.kind === 'bag') return `${productPath(CORE_22L_SLUG)}?${new URLSearchParams({ [BUILD_PARAM.COLOUR]: visual.colour, [BUILD_PARAM.PATCH]: visual.patch }).toString()}`;
  return jaaliHref(visual);
}

/** Four everyday moments, two with each bag. */
export function ScenesSection() {
  return (
    <section aria-labelledby="scenes-title" className="wrap pb-24">
      <div className="mb-8 flex max-w-2xl flex-col gap-3">
        <h2 id="scenes-title" className="font-display text-display-md font-bold">
          Har scene ka basta.
        </h2>
        <p className="text-lg text-body">From Monday&apos;s lecture to Sunday&apos;s trek. Tap a bag to make it yours.</p>
      </div>
      <ul className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
        {SCENES.map((scene) => (
          <li key={scene.id}>
            <Link to={sceneHref(scene)} className={cn('group relative flex h-[440px] flex-col overflow-hidden rounded-tile p-6 no-underline transition-transform duration-300 ease-(--ease-soft) hover:-translate-y-0.5', scene.ground, scene.ink)}>
              <span className="pointer-events-none absolute -bottom-6 -left-2 font-dev text-[140px] leading-none whitespace-nowrap opacity-[0.13] select-none" aria-hidden="true" lang="hi">
                {scene.dev}
              </span>
              <span className="relative flex items-start justify-between gap-3">
                <span className="font-display text-[34px] leading-none font-bold tracking-tight">{scene.title}</span>
                <span className="flex size-10 shrink-0 items-center justify-center rounded-full bg-paper text-ink transition-transform duration-300 group-hover:-rotate-45" aria-hidden="true">
                  →
                </span>
              </span>
              <span className="relative mt-3 text-[15px] leading-snug opacity-90">{scene.line}</span>
              <span className="absolute inset-x-0 bottom-0 flex justify-center transition-transform duration-300 group-hover:-translate-y-1">
                <ProductVisual visual={scene.visual} size={220} />
              </span>
              <HandNote arrow="down-right" arrowSide="after" className="absolute bottom-[216px] left-6">
                {scene.note}
              </HandNote>
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}
