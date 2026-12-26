import type { GathriMood } from '@/components/brand/gathriParts';
import type { ProductVisual } from '@/features/catalog/schemas';

/**
 * Gathri's scripted answers. Copy from the design reference; every answer names the next step.
 * A live assistant can replace this later behind the same shape.
 */
export const CHAT_PAGES = ['home', 'shop', 'product', 'klub'] as const;
export type ChatPage = (typeof CHAT_PAGES)[number];

export const QUESTION_IDS = ['pick', 'order', 'zip', 'compare', 'dirt', 'fit', 'monsoon', 'patch', 'tag', 'vote', 'chapter'] as const;
export type QuestionId = (typeof QUESTION_IDS)[number];

export interface Answer {
  question: string;
  answer: string;
  mood: GathriMood;
  card?: { visual: ProductVisual; name: string; meta: string };
}

export const ANSWERS: Record<QuestionId, Answer> = {
  pick: {
    question: 'College + gym, 16" laptop, Mumbai rain. Which one should I get?',
    answer: 'Jaali 20L, our first drop. The sleeve takes your 16-inch laptop, and black hides daily dust. The shell is water-resistant, not monsoon-proof. It is not on sale yet, so join the waitlist and I will message you when it opens.',
    mood: 'happy',
    card: { visual: { kind: 'jaali', colour: 'midnight', charms: ['chai', 'train'] }, name: 'Jaali 20L', meta: '₹2,499, waitlist open' },
  },
  order: {
    question: 'Kab milega? When can I buy?',
    answer: 'Not yet. Drop 001 is the Jaali 20L, and the waitlist is open on its page. We message you once, when it opens. The Klub gets in 24 hours early.',
    mood: 'happy',
  },
  zip: {
    question: 'Zip toot gaya, kya karun?',
    answer: 'Zip repairs are free. Most are fixed at home in 5 minutes with the free part we send, or we book a free pickup.',
    mood: 'wide',
  },
  compare: {
    question: 'Jaali 20L vs Core 22L, difference?',
    answer: 'Jaali 20L is Drop 001: slots on the front take rubber charms, like chai, an auto or a patang. Core 22L takes a city patch and your name. It has no drop date yet, but you can design one for the Klub to vote on.',
    mood: 'calm',
    card: { visual: { kind: 'jaali', colour: 'midnight', charms: ['chai', 'patang', 'auto'] }, name: 'Jaali 20L', meta: '₹2,499, waitlist open' },
  },
  dirt: {
    question: 'Which colour hides dirt best?',
    answer: 'Ink and Neem hide dust and scuffs best. Stone looks great but shows marks. All colours wipe clean with a damp cloth.',
    mood: 'calm',
  },
  fit: {
    question: 'Will my 16" laptop fit?',
    answer: 'Yes. The Jaali and the Core both have a padded sleeve for laptops up to 16 inches. A 17-inch gaming laptop will not fit.',
    mood: 'happy',
  },
  monsoon: {
    question: 'Is Mitti okay in the monsoon?',
    answer: 'Yes. Every colour uses the same water-resistant 600D shell and taped zips. Mitti darkens a little when wet and dries back to its colour.',
    mood: 'calm',
  },
  patch: {
    question: 'Can I change the patch later?',
    answer: 'Yes. Patches are velcro-backed, so you can swap one in seconds, say when you move from Lucknow to Bengaluru. The planned price is ₹299 each.',
    mood: 'wink',
  },
  tag: {
    question: 'How do I earn a chapter tag?',
    answer: 'Turn up to a chapter meetup and check in with your Klub number. The tag is handed over there; it cannot be bought. Meetup dates are on the Klub page.',
    mood: 'wink',
  },
  vote: {
    question: 'When does the Drop 002 vote close?',
    answer: 'There is no closing date yet. It is one vote per member number, and you see the count as votes come in.',
    mood: 'wide',
  },
  chapter: {
    question: 'Can I start a chapter in my city?',
    answer: 'Yes. A city becomes a chapter at 50 members. Back your city on the Klub page and share it; I will tell you when it crosses 50.',
    mood: 'happy',
  },
};

export interface PageScript {
  greeting: string;
  starters: readonly QuestionId[];
}

export const PAGE_SCRIPTS: Record<ChatPage, PageScript> = {
  home: {
    greeting: 'Namaste! Main Gathri hoon. I know every bag, size and drop.',
    starters: ['pick', 'fit', 'zip'],
  },
  shop: {
    greeting: 'Namaste! Comparing bags? Tell me how you will use it and I will narrow it down.',
    starters: ['compare', 'dirt', 'pick'],
  },
  product: {
    greeting: 'Namaste! Questions about this bag? Size, fit, colours: poochho.',
    starters: ['fit', 'monsoon', 'patch'],
  },
  klub: {
    greeting: 'Namaste! I can help with tags, votes, meetups and your number.',
    starters: ['tag', 'vote', 'chapter'],
  },
};

/** Topic buttons shown before the first question. */
export const TOPICS: ReadonlyArray<{ id: QuestionId; title: string; hint: string; tone: string }> = [
  { id: 'pick', title: 'Pick a bag', hint: 'for your days', tone: 'bg-haldi text-ink' },
  { id: 'fit', title: 'Size and fit', hint: 'laptop, bottle, kit', tone: 'bg-ink text-paper' },
  { id: 'order', title: 'When can I buy?', hint: 'Drop 001 waitlist', tone: 'bg-mitti text-paper' },
  { id: 'zip', title: 'Repairs', hint: 'free zip and strap fixes', tone: 'bg-sand text-ink' },
  { id: 'vote', title: 'Klub and drops', hint: 'votes, tags, dates', tone: 'bg-forest text-paper' },
  { id: 'patch', title: 'Make it yours', hint: 'patch, name, tag', tone: 'bg-paper text-mitti border-[1.5px] border-line' },
];
