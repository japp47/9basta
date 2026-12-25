import { Link } from 'react-router';
import { BagIllustration } from '@/components/brand/BagIllustration';
import { HandNote } from '@/components/brand/HandNote';
import type { BagColourId, PatchId } from '@/constants/catalog';
import { CORE_22L_SLUG, productPath } from '@/constants/routes';
import { BUILD_PARAM } from '@/features/builder/buildParams';
import { cn } from '@/lib/cn';

interface Scene {
  id: string;
  title: string;
  /** The same moment in Hindi, set big behind the bag. */
  dev: string;
  line: string;
  note: string;
  colour: BagColourId;
  patch: PatchId;
  ground: string;
  ink: string;
}

const SCENES: readonly Scene[] = [
  { id: 'college', title: '8 am lecture', dev: 'कॉलेज', line: 'Laptop, notes, charger and the canteen samosa you will regret.', note: 'attendance: present', colour: 'stone', patch: 'lko', ground: 'bg-grad-haldi', ink: 'text-ink' },
  { id: 'office', title: 'Office commute', dev: 'दफ़्तर', line: 'Metro-proof, rain-ready, and looks fine in the 11 am meeting.', note: 'tiffin pocket, yes', colour: 'ink', patch: 'del', ground: 'bg-grad-ink', ink: 'text-paper' },
  { id: 'home', title: 'Ghar wapsi', dev: 'घर', line: 'Sleeper class, fourteen hours, and the laddoos on the way back.', note: 'mummy approved', colour: 'terra', patch: 'knp', ground: 'bg-grad-mitti', ink: 'text-paper' },
  { id: 'weekend', title: 'Weekend scene', dev: 'वीकेंड', line: 'Chai tapri at six, trek at seven. Same bag, no change of plans.', note: 'dust? hides it', colour: 'neem', patch: 'blr', ground: 'bg-grad-neem', ink: 'text-paper' },
];

function sceneHref(scene: Scene): string {
  const params = new URLSearchParams({ [BUILD_PARAM.COLOUR]: scene.colour, [BUILD_PARAM.PATCH]: scene.patch });
  return `${productPath(CORE_22L_SLUG)}?${params.toString()}`;
}

/** Four everyday moments, each with the colour and patch that suits it, one click from the builder. */
export function ScenesSection() {
  return (
    <section aria-labelledby="scenes-title" className="wrap pb-24">
      <div className="mb-8 flex max-w-2xl flex-col gap-3">
        <h2 id="scenes-title" className="font-display text-display-md font-bold">
          One basta, every scene.
        </h2>
        <p className="text-lg text-body">Same bag from Monday&apos;s lecture to Sunday&apos;s train. Pick the moment, we will set it up for you.</p>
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
                <BagIllustration size={220} colour={scene.colour} patch={scene.patch} showTag />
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
