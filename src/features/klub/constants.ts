import type { MeetupFormat } from './schemas';

export interface MeetupFormatInfo {
  label: string;
  /** What happens, in one line. */
  summary: string;
  /** The charm a member takes home for turning up. */
  charm: string;
  /** Dot colour that marks the format on its card. */
  dot: string;
}

/** Adding a format: add its id to MEETUP_FORMAT_IDS and the compiler asks for its entry here. */
export const MEETUP_FORMATS: Record<MeetupFormat, MeetupFormatInfo> = {
  baithak: { label: 'Basta Baithak', summary: 'The monthly chapter meetup. Show your build, vote on the next drop, meet your chapter.', charm: 'Chapter charm', dot: 'bg-haldi' },
  quest: { label: 'Basta Quest', summary: 'Teams of three to five, one day, a list of challenges across the old city.', charm: 'Quest charm', dot: 'bg-mitti' },
  mistri: { label: 'Mistri day', summary: 'Bring any 9Basta bag for a free repair, live name embroidery and charm swaps.', charm: 'Mistri charm', dot: 'bg-neem' },
  walk: { label: 'Walk and chai', summary: 'A slow heritage walk through an old quarter, ending in breakfast.', charm: 'Trail charm', dot: 'bg-pen' },
  raat: { label: 'Raat walk', summary: 'An evening walk or easy run on a lit route, with a women-led pace group.', charm: 'Nakshatra charm', dot: 'bg-ink' },
  campus: { label: 'Campus Baithak', summary: 'A meetup on campus, run by the student lead of that college.', charm: 'Campus charm', dot: 'bg-rose' },
};
