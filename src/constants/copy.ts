import type { CharmId } from './jaali';

/**
 * The brand's voice in one place: casual, Hinglish where it lands, never shouty.
 * Hindi lines carry lang="hi" wherever they are rendered.
 */
export const BRAND_LINE_HI = 'बस्ता, बड़ा हो गया।';

/** The running strip above the footer: plain English, each line true on its own, with a charm after it. */
export const TAGLINES = [
  { id: 'scenes', text: 'One bag. Every scene.', charm: 'rocket' },
  { id: 'chai', text: 'Press in your chai.', charm: 'chai' },
  { id: 'zip', text: 'Zip broke? We fix it free.', charm: 'auto' },
  { id: 'name', text: 'Your name on the pocket.', charm: 'kamal' },
  { id: 'klub', text: 'Designed by the Klub.', charm: 'train' },
  { id: 'sunday', text: 'Sundays are for Chhutti.', charm: 'patang' },
] as const satisfies readonly { id: string; text: string; charm: CharmId }[];

/** What everyone shouted when the power went, and when it came back. The theme switch says each once. */
export const LIGHTS_OFF_LINE = 'Power cut. Everyone out in the gully!';
export const LIGHTS_ON_LINE = 'Light aa gayi!';

/** Shown on a public build that still runs on the mock API. */
export const PREVIEW_ANNOUNCEMENT = 'Preview site. Nothing you type here is saved yet.';
export const PREVIEW_NOT_SAVED = "This is a preview site, so your details weren't saved.";

export const PREVIEW_NO_NUMBER = "This is a preview site, so your name wasn't saved. Roll numbers open with the Klub.";
export const PREVIEW_VOTING = 'Voting opens with the Klub.';
export const PREVIEW_BACKING = 'Backing a city opens with the Klub.';
export const PREVIEW_BUILDS = 'Sharing and upvoting builds opens with the Klub.';

export const FOOTER_LINE = 'One bag for every scene, designed with the Klub.';
