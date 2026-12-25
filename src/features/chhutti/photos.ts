import bell from './photos/bell.webp';
import bellPhone from './photos/bell-phone.webp';
import classroom from './photos/class.webp';
import classroomPhone from './photos/class-phone.webp';
import crowd from './photos/crowd.webp';
import crowdPhone from './photos/crowd-phone.webp';
import delhi from './photos/delhi.webp';
import delhiPhone from './photos/delhi-phone.webp';
import desks from './photos/desks.webp';
import desksPhone from './photos/desks-phone.webp';
import gully from './photos/gully.webp';
import gullyPhone from './photos/gully-phone.webp';
import hand from './photos/hand.webp';
import hands from './photos/hands.webp';
import huddle from './photos/huddle.webp';
import huddlePhone from './photos/huddle-phone.webp';
import jaipur from './photos/jaipur.webp';
import jaipurPhone from './photos/jaipur-phone.webp';
import run from './photos/run.webp';
import runPhone from './photos/run-phone.webp';
import stapu from './photos/stapu.webp';
import stapuPhone from './photos/stapu-phone.webp';
import tiffin from './photos/tiffin.webp';
import tiffinPhone from './photos/tiffin-phone.webp';

const COMMONS = 'https://commons.wikimedia.org/wiki/File:';
const CC = 'https://creativecommons.org/';

export const LICENCES = {
  cc0: { name: 'CC0', url: `${CC}publicdomain/zero/1.0/` },
  by2: { name: 'CC BY 2.0', url: `${CC}licenses/by/2.0/` },
  bySa2: { name: 'CC BY-SA 2.0', url: `${CC}licenses/by-sa/2.0/` },
  bySa3: { name: 'CC BY-SA 3.0', url: `${CC}licenses/by-sa/3.0/` },
  bySa4: { name: 'CC BY-SA 4.0', url: `${CC}licenses/by-sa/4.0/` },
} as const;

export interface Photo {
  src: string;
  width: number;
  height: number;
  /** A smaller copy for phones. */
  phone?: { src: string; width: number };
  /** What is in the picture, for someone who cannot see it. */
  alt: string;
}

/** Real photos under licences that allow commercial use. They stand in until Chhutti has photos of its own. */
export const PHOTOS = {
  hands: { src: hands, width: 1920, height: 1280, alt: 'A raised hand wearing the black Chhutti band, in front of a crowd and warm stage lights' },
  /** The hand from the photo above, cut out, to stand in front of the big word. */
  hand: { src: hand, width: 1920, height: 1280, alt: '' },
  huddle: { src: huddle, width: 1920, height: 1080, phone: { src: huddlePhone, width: 960 }, alt: 'A cricket team in a huddle, seen from the ground, their heads dark against the sun' },
  bell: { src: bell, width: 1920, height: 1080, phone: { src: bellPhone, width: 960 }, alt: 'A hand holding up a round brass school bell' },
  class: { src: classroom, width: 1920, height: 1100, phone: { src: classroomPhone, width: 960 }, alt: 'Rows of empty desks in a college classroom, with evening light in the window' },
  run: { src: run, width: 1920, height: 1078, phone: { src: runPhone, width: 960 }, alt: 'A runner in yellow at full stride, the street behind blurred by speed' },
  tiffin: { src: tiffin, width: 1920, height: 1098, phone: { src: tiffinPhone, width: 960 }, alt: 'Samosas and two glasses of cutting chai on a dark table' },
  desks: { src: desks, width: 1920, height: 1103, phone: { src: desksPhone, width: 960 }, alt: 'Long wooden desks in a dim classroom, light falling along the tops' },
  crowd: { src: crowd, width: 1920, height: 1062, phone: { src: crowdPhone, width: 960 }, alt: '' },
  gully: { src: gully, width: 1920, height: 640, phone: { src: gullyPhone, width: 1200 }, alt: 'Street cricket between two buildings, seen from a balcony high above' },
  stapu: { src: stapu, width: 1100, height: 1237, phone: { src: stapuPhone, width: 720 }, alt: 'A hopscotch court drawn on tarmac in yellow chalk, numbered one to eleven' },
  delhi: { src: delhi, width: 1440, height: 954, phone: { src: delhiPhone, width: 800 }, alt: 'India Gate in Delhi, dark against a low sun' },
  jaipur: { src: jaipur, width: 1440, height: 961, phone: { src: jaipurPhone, width: 720 }, alt: 'The latticed windows of Hawa Mahal in Jaipur' },
} as const satisfies Record<string, Photo>;
export type PhotoId = keyof typeof PHOTOS;

export interface PhotoCredit {
  id: PhotoId;
  what: string;
  by: string;
  page: string;
  licence: keyof typeof LICENCES;
}

/** Everyone whose photo is on the page. Every licence but CC0 requires this. */
export const PHOTO_CREDITS: readonly PhotoCredit[] = [
  { id: 'hands', what: 'Raised hand', by: 'Jo Jo', page: `${COMMONS}Jo_Jo_2017_(Unsplash).jpg`, licence: 'cc0' },
  { id: 'huddle', what: 'Cricket huddle', by: 'Adnan Mughanni', page: `${COMMONS}Group-1.jpg`, licence: 'bySa4' },
  { id: 'bell', what: 'School bell', by: 'Fotokannan', page: `${COMMONS}School_bell_2.jpg`, licence: 'bySa3' },
  { id: 'class', what: 'Classroom', by: 'Billjones94', page: `${COMMONS}Inside_of_a_classroom_of_CU.jpg`, licence: 'bySa4' },
  { id: 'run', what: 'Runner', by: 'Throughmyeyesonly Joe', page: `${COMMONS}Mumbai_Marathon_2011_runner.jpg`, licence: 'by2' },
  { id: 'tiffin', what: 'Samosa and chai', by: 'Sarkar Sayantan', page: `${COMMONS}Samosa_with_cutting_chai_-_1.jpg`, licence: 'bySa4' },
  { id: 'desks', what: 'Desks', by: 'Billjones94', page: `${COMMONS}A_classroom_at_the_Dept_of_History_in_University_of_Calcutta.jpg`, licence: 'bySa4' },
  { id: 'crowd', what: 'Crowd', by: 'William White', page: `${COMMONS}William_White_2015-09-17_(Unsplash).jpg`, licence: 'cc0' },
  { id: 'gully', what: 'Street cricket', by: 'Kritzolina', page: `${COMMONS}Street_Circket_03.jpg`, licence: 'bySa4' },
  { id: 'stapu', what: 'Hopscotch', by: 'יעקב', page: `${COMMONS}AlvikSchool4747.JPG`, licence: 'bySa4' },
  { id: 'delhi', what: 'India Gate', by: 'Ashwin Kumar', page: `${COMMONS}India_Gate_(28499555022).jpg`, licence: 'bySa2' },
  { id: 'jaipur', what: 'Hawa Mahal', by: 'wonker', page: `${COMMONS}Hall_Of_The_Winds_(2374765058).jpg`, licence: 'by2' },
];
