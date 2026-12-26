import { COMMONS, type PhotoCredit } from '@/constants/licences';
import type { PlaceId } from './places';
import type { PropId } from './props';
import type { ThingId } from './things';

const UNSPLASH = 'https://unsplash.com/';
const REFERRAL = '?utm_source=9basta&utm_medium=referral';

function unsplash(what: string, by: string, handle: string, photo: string): Omit<PhotoCredit, 'id'> {
  return { what, by, byUrl: `${UNSPLASH}@${handle}${REFERRAL}`, page: `${UNSPLASH}photos/${photo}${REFERRAL}`, licence: 'unsplash' };
}

/** Everyone whose photo we use. The licences ask for it, and the type makes sure nobody is left out. */
export const CREDITS: Record<ThingId | PlaceId | PropId, Omit<PhotoCredit, 'id'>> = {
  hook: { what: 'Hook', by: 'Ser Amantio di Nicolao', page: `${COMMONS}Door-mounted_coat_hanger_in_Subway_restaurant_bathroom.jpg`, licence: 'bySa3' },
  shirt: { what: 'Shirt', by: 'ChristianGlaeser', page: `${COMMONS}Blue_Business_Shirt.jpg`, licence: 'bySa3' },
  wall: { what: 'Wall', by: 'Neoclassicism Enthusiast', page: `${COMMONS}106_Strada_General_Henri_Mathias_Berthelot,_Bucharest_(04).jpg`, licence: 'cc0' },
  laptop: { what: 'Laptop', by: 'Carlos Muza', page: `${COMMONS}Statistics_on_a_laptop_(Unsplash).jpg`, licence: 'cc0' },
  notebook: { what: 'Notebook', by: 'Ian Schneider', page: `${COMMONS}Stickers_on_a_notebook_(Unsplash).jpg`, licence: 'cc0' },
  charger: { what: 'Charger', by: 'Evan-Amos', page: `${COMMONS}Notebook-Computer-AC-Adapter.jpg`, licence: 'pd' },
  samosa: { what: 'Samosa', by: 'Sarkar Sayantan', page: `${COMMONS}Samosa_with_cutting_chai_-_1.jpg`, licence: 'bySa4' },
  tiffin: { what: 'Tiffin', by: 'Nipunbayas', page: `${COMMONS}Tiffin_box.jpg`, licence: 'bySa3' },
  bottle: { what: 'Bottle', by: 'Gannu03', page: `${COMMONS}Stainless_Steel_Water_Bottle.jpg`, licence: 'bySa4' },
  glasses: { what: 'Sunglasses', by: 'David Lezcano', page: `${COMMONS}Reflective_sunglasses_(Unsplash).jpg`, licence: 'cc0' },
  keys: { what: 'Keys', by: 'Pittigrilli', page: `${COMMONS}Door_key_from_lock_type_BKS_Janus_on_keyring_from_company_O%26K_(Orenstein_%26_Koppel).jpg`, licence: 'bySa4' },
  laddoos: { what: 'Laddoos', by: 'Divya Kudua', page: `${COMMONS}Besan_Laddoo_Sweets_India_cropped.jpg`, licence: 'by2' },
  flask: { what: 'Steel flask', by: 'Schekinov Alexey Victorovich', page: `${COMMONS}${encodeURIComponent('Термос_(4).jpg')}`, licence: 'bySa4' },
  ball: { what: 'Ball', by: 'Santeri Viinamäki', page: `${COMMONS}Tennis_ball_on_tennis_court_20170619.jpg`, licence: 'bySa4' },
  boots: { what: 'Boots', by: 'Alexander Andrews', page: `${COMMONS}The_Photographers_Backpack_(Unsplash).jpg`, licence: 'cc0' },
  thermos: { what: 'Tartan flask', by: 'Quercus acuta', page: `${COMMONS}Vintage_Aladdin_Vacuum_Flas.jpg`, licence: 'bySa4' },
  camera: { what: 'Camera', by: 'Mitchell Hollander', page: `${COMMONS}Photographer%27s_Camera_(Unsplash).jpg`, licence: 'cc0' },
  calculator: unsplash('Calculator', 'Annie Spratt', 'anniespratt', 'white-casio-calculator-r_m-JKJVto0'),
  coffee: unsplash('Coffee', 'Jesse Kojo Kuntoh', 'jesse_k', 'brown-paper-coffee-cup-OphWafgjlww'),
  cap: unsplash('Cap', 'sonu kumar', 'sonu_kmr', 'a-yellow-baseball-cap-on-a-white-background-8XZBP38QJFM'),
  gloves: unsplash('Gloves', 'Smithsonian', 'smithsonian', 'vintage-red-boxing-gloves-with-laces-on-a-dark-background-vEOOuKN6pOA'),
  headphones: unsplash('Headphones', 'YearOne', 'year1', 'black-and-blue-cordless-headphones-1rNoTVnNfC0'),
  shoes: unsplash('Shoes', 'Brett Jordan', 'brett_jordan', 'pair-of-black-low-top-running-shoes-0-90a4mjs4o'),
  powerbank: unsplash('Power bank', 'Sai Balaji Varma Gadhiraju', 'saivarma2000', 'red-leather-case-on-black-surface-QsVafcI4ouo'),
  shaker: unsplash('Shaker', 'Eastman Childs', 'eternalseconds', 'a-blender-bottle-sitting-on-top-of-a-counter-aVuX_kXlJGo'),
  towel: unsplash('Towel', 'MADEINEGYPT.CA', 'egycan', 'a-gray-towel-folded-on-top-of-a-bed-46g2RzaaxJ0'),
  wallet: unsplash('Wallet', 'Kisetsu Co', 'kisetsuco', 'brown-leather-bifold-wallet-on-black-leather-textile-Xbjf9nnEQ4s'),
  classroom: unsplash('Classroom', 'Allen Y', 'yanahd', 'empty-classroom-with-sunlight-casting-shadows-DknG_UtWXyA'),
  oldClassroom: unsplash('Old classroom', 'Vida Huang', 'rebylulu', 'empty-classroom-with-wooden-desks-and-blackboard-_YQyZRGWOR4'),
  metro: unsplash('Metro station', 'Asif Ahmed', 'asidahmed', 'a-green-and-white-train-pulling-into-a-train-station-N8bQPdaZ2iU'),
  gym: unsplash('Gym', 'Luis Reyes', 'tuga760', 'gray-scale-photo-of-dumbbells-mTorQ9gFfOg'),
  street: unsplash('Street at night', 'Vaibhav Gupta', 'skinnyshutter', 'two-people-walk-down-a-narrow-dimly-lit-street-H-3gMuPHX_0'),
  train: unsplash('Train in the mist', 'Shivansh Singh', 'snapsbyshivansh', 'a-train-on-the-railway-tracks-0BA7vWhhpCE'),
  mountains: unsplash('Mountains', 'Yuvraj Shivhare', 'yuvraj_shivhare', 'a-snow-covered-mountain-range-under-a-cloudy-sky-7lFaerbGpBI'),
  maidan: unsplash('Maidan', 'VD Photography', 'vdphotography', 'a-person-standing-on-a-beach-holding-a-bat-o3LK1XiV8qQ'),
};
