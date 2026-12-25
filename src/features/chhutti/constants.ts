import type { CharmId } from '@/constants/jaali';
import type { PhotoId } from './photos';

export const RUN_CITY_IDS = ['ncr', 'jaipur'] as const;
export type RunCityId = (typeof RUN_CITY_IDS)[number];

export interface RunCity {
  id: RunCityId;
  name: string;
  line: string;
}

export const RUN_CITIES: Record<RunCityId, RunCity> = {
  ncr: { id: 'ncr', name: 'Delhi NCR', line: 'Delhi, Gurgaon and Noida, all on one register.' },
  jaipur: { id: 'jaipur', name: 'Jaipur', line: 'Pink walls and 4 pm light. Hard to beat for a run.' },
};

/** The four houses are four of the bag charms. */
export const HOUSE_IDS = ['chai', 'patang', 'auto', 'rocket'] as const satisfies readonly CharmId[];
export type HouseId = (typeof HOUSE_IDS)[number];

export interface House {
  id: HouseId;
  name: string;
  /** What this house plays in the Desk Rave. */
  plays: string;
}

export const HOUSES: Record<HouseId, House> = {
  chai: { id: 'chai', name: 'Chai', plays: 'Desk' },
  patang: { id: 'patang', name: 'Kite', plays: 'Anklet bells' },
  auto: { id: 'auto', name: 'Auto', plays: 'Steel lid' },
  rocket: { id: 'rocket', name: 'Rocket', plays: 'Shoes' },
};

export interface SundayStep {
  id: string;
  title: string;
  body: string;
  photo: PhotoId;
}

/** The order of a Sunday. It is a real sequence, one photo each. */
export const SUNDAY_STEPS: readonly SundayStep[] = [
  { id: 'bell', title: 'The bell', body: 'One brass school bell at 4 pm sharp. It starts every run and it ends every run.', photo: 'bell' },
  { id: 'attendance', title: 'Attendance', body: 'Say “present”, get your band, draw a house, and meet your bench partner.', photo: 'class' },
  { id: 'run', title: 'The run', body: '3K with your bench. Your bag stays at our bag counter, so you run light.', photo: 'run' },
  { id: 'tiffin', title: 'Tiffin and games', body: 'Boxes open, everyone shares. Each bench talks one question through, then someone starts a game.', photo: 'tiffin' },
  { id: 'rave', title: 'The Desk Rave', body: 'The whole class drums on the desks till the last bell. Home before dinner.', photo: 'desks' },
];

export interface Bench {
  id: string;
  name: string;
  pace: string;
  body: string;
  /** How far the line travels while it crosses the screen, in vw. The faster the bench, the further it goes. */
  travel: number;
}

export const BENCHES: readonly Bench[] = [
  { id: 'front', name: 'Front bench', pace: 'runs', body: 'Hand up before the question ends. Same energy here.', travel: 95 },
  { id: 'middle', name: 'Middle bench', pace: 'jogs', body: 'Fast enough to sweat, slow enough to gossip.', travel: 50 },
  { id: 'back', name: 'Backbench', pace: 'walks', body: 'And talks, mostly. A host always walks last, so nobody gets left behind.', travel: 14 },
];

export interface Period {
  id: string;
  name: string;
  when: string;
  body: string;
  crowd: string;
}

export const PERIODS: readonly Period[] = [
  { id: 'pt', name: 'PT Period', when: 'Every Sunday, 4\u00a0pm', body: 'Bell, attendance, 3K in three benches, tiffin, the Desk Rave.', crowd: 'Everyone. Come alone, it works.' },
  { id: 'free', name: 'Free Period', when: 'Smog days and rain days', body: 'No run. Kho-kho, stapu and pen fight indoors, house against house.', crowd: 'For people who hate laps and remember every rule.' },
  { id: 'away', name: 'Away Match', when: 'A new gully each time', body: 'Gully cricket in someone else’s gully. Tennis ball, brick wickets, house against house.', crowd: 'For anyone who still calls first batting.' },
  { id: 'trip', name: 'Field Trip', when: 'Once a month', body: 'A 4K walk-run through an old part of the city. Five stops, a story and a stamp at each.', crowd: 'For explorers with a bag on their back.' },
  { id: 'half', name: 'Half Day', when: 'Thursdays, 6:30\u00a0pm', body: 'A 3K near your office, then chai. Home by 8:30. Each company is a class.', crowd: 'For teams who are done with bowling nights.' },
  { id: 'project', name: 'Group Project', when: 'Once a month, after PT', body: 'Teams of four, one question per kilometre. At the end, everyone writes one way they can help.', crowd: 'For founders, students and creators.' },
  { id: 'annual', name: 'Annual Day', when: 'Every eight weeks', body: 'The house final, the loudest Desk Rave of the lot, and charms handed out on stage.', crowd: 'The party you earned.' },
];

export interface GoodToKnow {
  id: string;
  title: string;
  body: string;
}

export const GOOD_TO_KNOW: readonly GoodToKnow[] = [
  { id: 'date', title: 'First bell', body: 'The date for each city comes next. People on the register hear it first.' },
  { id: 'gate', title: 'The gate', body: 'Same gate, same time, every week. The exact spot goes only to people on the register.' },
  { id: 'air', title: 'Bad air day', body: 'We check the AQI before every bell. If it is bad we walk, go indoors or call it off, and tell you.' },
  { id: 'who', title: 'Who can come', body: '18 and over. No running background needed, the backbench exists for a reason.' },
];

/** How loud the gong is allowed to be. */
export const GONG_VOLUME = 0.32;
