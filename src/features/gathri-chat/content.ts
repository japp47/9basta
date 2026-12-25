import type { GathriMood } from '@/components/brand/gathriParts';
import type { BagColourId } from '@/constants/catalog';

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
  card?: { colour: BagColourId; name: string; meta: string };
}

export const ANSWERS: Record<QuestionId, Answer> = {
  pick: {
    question: 'College + gym, 16" laptop, Mumbai rain. Kaunsa lun?',
    answer: 'Core 22L in Neem. The 16-inch sleeve fits, the 600D shell handles Mumbai rain, and Neem hides daily dust. Add a Shift Pod so gym kit stays away from your laptop.',
    mood: 'happy',
    card: { colour: 'neem', name: 'Core 22L in Neem', meta: '₹3,499, 41 left' },
  },
  order: {
    question: 'Mera order kahan hai?',
    answer: 'Once you order, I can track it here with your order number. Every bag ships within two days.',
    mood: 'happy',
  },
  zip: {
    question: 'Zip toot gaya, kya karun?',
    answer: 'Zip repairs are free. Most are fixed at home in 5 minutes with the free part we send, or we book a free pickup.',
    mood: 'wide',
  },
  compare: {
    question: 'Core 22L vs Commute 18L, difference?',
    answer: 'Core 22L takes a 16-inch laptop and a day’s kit, and it is live now in Drop 001. Commute 18L is slimmer, for a 14-inch laptop and a light day; it is Drop 002 and still in the Klub vote.',
    mood: 'calm',
    card: { colour: 'ink', name: 'Core 22L in Ink', meta: '₹3,499, in stock' },
  },
  dirt: {
    question: 'Which colour hides dirt best?',
    answer: 'Ink and Neem hide dust and scuffs best. Stone looks great but shows marks. All colours wipe clean with a damp cloth.',
    mood: 'calm',
  },
  fit: {
    question: 'Will my 16" laptop fit?',
    answer: 'Yes. The padded sleeve takes laptops up to 16 inches and 36 cm wide, like a 16-inch MacBook Pro. A 17-inch gaming laptop will not fit.',
    mood: 'happy',
  },
  monsoon: {
    question: 'Is Mitti okay in the monsoon?',
    answer: 'Yes. Every colour uses the same water-resistant 600D shell and taped zips. Mitti darkens a little when wet and dries back to its colour.',
    mood: 'calm',
  },
  patch: {
    question: 'Can I change the patch later?',
    answer: 'Yes. Patches are velcro-backed. Buy any city patch for ₹299 and swap it in seconds, say when you move from Lucknow to Bengaluru.',
    mood: 'wink',
  },
  tag: {
    question: 'How do I earn a chapter tag?',
    answer: 'Turn up to a chapter meetup and check in with your Klub number. The tag is handed over there; it cannot be bought. Meetup dates are on the Klub page.',
    mood: 'wink',
  },
  vote: {
    question: 'When does the Drop 002 vote close?',
    answer: 'Sunday at 9 PM. One vote per member number, and you see live results after you vote.',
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
  nudgeTitle: string;
  nudgeBody: string;
  starters: readonly QuestionId[];
}

export const PAGE_SCRIPTS: Record<ChatPage, PageScript> = {
  home: {
    greeting: 'Namaste! Main Gathri hoon. I know every bag, size and drop.',
    nudgeTitle: 'Bag chunne mein help chahiye?',
    nudgeBody: 'Size, laptop fit, repairs. Ask me.',
    starters: ['pick', 'fit', 'zip'],
  },
  shop: {
    greeting: 'Namaste! Comparing bags? Tell me how you will use it and I will narrow it down.',
    nudgeTitle: 'Compare karna hai?',
    nudgeBody: 'Tell me your day, I’ll narrow it to one bag.',
    starters: ['compare', 'dirt', 'pick'],
  },
  product: {
    greeting: 'Namaste! Questions about the Core 22L? Size, fit, colours, patches: poochho.',
    nudgeTitle: 'Will your laptop fit?',
    nudgeBody: 'Ask me anything about the Core 22L.',
    starters: ['fit', 'monsoon', 'patch'],
  },
  klub: {
    greeting: 'Namaste! I can help with tags, votes, meetups and your number.',
    nudgeTitle: 'Klub sawaal?',
    nudgeBody: 'Tags, votes, meetups. Main hoon na.',
    starters: ['tag', 'vote', 'chapter'],
  },
};

/** Topic buttons shown before the first question. */
export const TOPICS: ReadonlyArray<{ id: QuestionId; title: string; hint: string; tone: string }> = [
  { id: 'pick', title: 'Pick a bag', hint: 'for your days', tone: 'bg-haldi text-ink' },
  { id: 'fit', title: 'Size and fit', hint: 'laptop, bottle, kit', tone: 'bg-ink text-paper' },
  { id: 'order', title: 'Track order', hint: 'where is my bag', tone: 'bg-mitti text-paper' },
  { id: 'zip', title: 'Repairs', hint: 'free zip and strap fixes', tone: 'bg-sand text-ink' },
  { id: 'vote', title: 'Klub and drops', hint: 'votes, tags, dates', tone: 'bg-forest text-paper' },
  { id: 'patch', title: 'Make it yours', hint: 'patch, name, tag', tone: 'bg-paper text-mitti border-[1.5px] border-line' },
];
