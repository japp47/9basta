import type { BagColourId, BUILDER_COLOUR_IDS, PatchId } from '@/constants/catalog';
import type { Theme } from '@/constants/theme';

export type StageColourId = (typeof BUILDER_COLOUR_IDS)[number];

/** The ground behind the bag and the letters on it, picked so both the bag and the name stand out. */
export const STAGE_LOOK: Record<StageColourId, Record<Theme, { ground: string; letters: string }>> = {
  ink: { light: { ground: 'var(--color-haldi-light)', letters: 'var(--color-mitti-deep)' }, dark: { ground: 'var(--color-lamp)', letters: 'var(--color-night)' } },
  stone: { light: { ground: 'var(--color-mitti)', letters: 'var(--color-cream)' }, dark: { ground: 'var(--color-night-raised)', letters: 'var(--color-lamp)' } },
  neem: { light: { ground: 'var(--color-pale-neem)', letters: 'var(--color-forest)' }, dark: { ground: 'var(--color-night-raised)', letters: 'var(--color-chalk-fixed)' } },
  terra: { light: { ground: 'var(--color-pale-mitti)', letters: 'var(--color-mitti-deep)' }, dark: { ground: 'var(--color-chalk-fixed)', letters: 'var(--color-night)' } },
};

export function stageLook(colour: BagColourId, theme: Theme) {
  return (colour in STAGE_LOOK ? STAGE_LOOK[colour as StageColourId] : STAGE_LOOK.ink)[theme];
}

/** Written across the stage, and on the pocket, until there is a name. */
export const EMPTY_STAGE_WORD = 'YOURS';
export const SAMPLE_NAME = 'YOUR NAME';

/** "Let Gathri pick" walks through these. */
export const GATHRI_PICKS = [
  { colour: 'neem', patch: 'knp', why: 'Neem hides daily dust, and the Kanpur patch is for home.' },
  { colour: 'stone', patch: 'del', why: 'Stone looks sorted in a meeting, and Delhi is for the metro.' },
  { colour: 'terra', patch: 'blr', why: 'Mitti for the weekend, and Bengaluru for the rest of the week.' },
] as const satisfies readonly { colour: StageColourId; patch: PatchId; why: string }[];
