import { CONTACT_EMAIL } from '@/constants/contact';

export const TOPIC_IDS = ['bag', 'klub', 'chhutti', 'other'] as const;
export type TopicId = (typeof TOPIC_IDS)[number];

interface Topic {
  /** On the button. */
  label: string;
  /** The subject line of the email. */
  subject: string;
  /** Finishes "I beg to state that I have ..." */
  matter: string;
}

export const TOPICS: Record<TopicId, Topic> = {
  bag: { label: 'A bag', subject: 'Question about a bag', matter: 'a question about a bag' },
  klub: { label: 'The Klub', subject: 'Question about the Klub', matter: 'a question about the Klub' },
  chhutti: { label: 'Chhutti run club', subject: 'Question about the Chhutti run club', matter: 'a question about the Chhutti run club' },
  other: { label: 'Something else', subject: 'Something else', matter: 'something else to say' },
};

/** The lines of every school leave application, in order. The visitor's own words go between the opening and the end. */
export const LETTER = {
  salutation: 'Respected 9Basta,',
  opening: (topic: TopicId) => `With due respect, I beg to state that I have ${TOPICS[topic].matter}:`,
  end: 'Yours obediently,',
} as const;

const LINE = '\r\n';

/** Opens the visitor's own mail app with the letter started. Nothing passes through this site. */
export function mailtoFor(topic: TopicId): string {
  const body = [LETTER.salutation, '', LETTER.opening(topic), '', '', '', LETTER.end, ''].join(LINE);
  return `mailto:${CONTACT_EMAIL}?subject=${encodeURIComponent(TOPICS[topic].subject)}&body=${encodeURIComponent(body)}`;
}
