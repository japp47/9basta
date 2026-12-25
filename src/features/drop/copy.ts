import type { DropStage } from './schemas';

interface DropCopy {
  /** The one line across the top of every page. */
  announcement: string;
  /** Short status for the hero and the shop banner. */
  status: string;
}

/** What the site says at each stage. The API's `stage` picks one, so opening the drop needs no copy change. */
export const DROP_COPY: Record<DropStage, DropCopy> = {
  waitlist: {
    announcement: 'Drop 001 is the Jaali 20L. The waitlist is open, and the Klub gets in 24 hours early.',
    status: 'Drop 001: waitlist open',
  },
  live: {
    announcement: 'Drop 001 is live: numbered bags, then khatam. Klub gets in 24 hours early.',
    status: 'Drop 001 is live',
  },
};
