import type { MeetupFormat } from './schemas';

export interface MeetupFormatInfo {
  label: string;
  /** What happens, in one line. */
  summary: string;
  /** The phidget a member takes home for turning up. */
  phidget: string;
  /** Dot colour that marks the format on its card. */
  dot: string;
}

/** Adding a format: add its id to MEETUP_FORMAT_IDS and the compiler asks for its entry here. */
export const MEETUP_FORMATS: Record<MeetupFormat, MeetupFormatInfo> = {
  baithak: { label: 'Basta Baithak', summary: 'The monthly chapter meetup. Show your build, vote on the next drop, meet your chapter.', phidget: 'Chapter phidget', dot: 'bg-haldi' },
  quest: { label: 'Basta Quest', summary: 'Teams of three to five, one day, a list of challenges across the old city.', phidget: 'Quest phidget', dot: 'bg-mitti' },
  mistri: { label: 'Mistri day', summary: 'Bring any 9Basta bag for a free repair, live name embroidery and phidget swaps.', phidget: 'Mistri phidget', dot: 'bg-neem' },
  walk: { label: 'Walk and chai', summary: 'A slow heritage walk through an old quarter, ending in breakfast.', phidget: 'Trail phidget', dot: 'bg-pen' },
  raat: { label: 'Raat walk', summary: 'An evening walk or easy run on a lit route, with a women-led pace group.', phidget: 'Nakshatra phidget', dot: 'bg-ink' },
  campus: { label: 'Campus Baithak', summary: 'A meetup on campus, run by the student lead of that college.', phidget: 'Campus phidget', dot: 'bg-rose' },
};
