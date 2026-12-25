/** Where someone is in life right now. Bench partners are picked from different ones. */
export const STAGE_OF_LIFE_IDS = ['college', 'fresher', 'working'] as const;
export type StageOfLifeId = (typeof STAGE_OF_LIFE_IDS)[number];

export interface StageOfLife {
  id: StageOfLifeId;
  label: string;
  /** Examples of what gets asked on a bench. They are written by us, not quotes from members. */
  youAsk: string;
  partner: string;
  theyAsk: string;
  leaveWith: string;
}

export const STAGES_OF_LIFE: Record<StageOfLifeId, StageOfLife> = {
  college: {
    id: 'college',
    label: 'In college',
    youAsk: 'How did you actually get your internship?',
    partner: 'Your bench partner already has the job, and still remembers having no clue.',
    theyAsk: 'Would anyone on your campus actually use this?',
    leaveWith: 'a senior who replies.',
  },
  fresher: {
    id: 'fresher',
    label: 'Just graduated',
    youAsk: 'Take the job, or start my own thing?',
    partner: 'Your bench partner took the job. Or didn’t, and can tell you how that is going.',
    theyAsk: 'I’m building something on weekends. Want in?',
    leaveWith: 'a gang again, now that the hostel group has gone quiet.',
  },
  working: {
    id: 'working',
    label: 'Working',
    youAsk: 'I have an idea. Who will tell me it’s bad?',
    partner: 'Your bench partner is a student who will say it straight.',
    theyAsk: 'Could you look at my CV for two minutes?',
    leaveWith: 'people who know your name, not your designation.',
  },
};
export const DEFAULT_STAGE_OF_LIFE: StageOfLifeId = 'college';

/** How a Sunday used to start. The answer to it stands inside the photo that follows. */
export const WHY_LINES = [
  { id: 'text', words: 'No one texted to ask who was free.' },
  { id: 'shout', words: 'You stood in the gully and shouted their name till they came down.' },
] as const;
export const WHY_ANSWER = 'That is the Sunday we are bringing back.';

export interface Reason {
  id: string;
  title: string;
  body: string;
}

export const REASONS: readonly Reason[] = [
  { id: 'partner', title: 'A bench partner', body: 'We seat you with someone who does something else. Come alone, it works better.' },
  { id: 'question', title: 'One real question', body: 'Work, money or an idea someone is building. Every bench talks one through.' },
  { id: 'tiffin', title: 'An open tiffin', body: 'Bring one box, eat from everyone’s.' },
  { id: 'games', title: 'Games you know', body: 'Kho-kho, pen fight, antakshari. You still know the rules.' },
];

export const GAMES: readonly Reason[] = [
  { id: 'khokho', title: 'Kho-kho', body: 'Two teams, one line, a lot of shouting.' },
  { id: 'pitthu', title: 'Pitthu', body: 'Seven stones, one ball, no mercy.' },
  { id: 'stapu', title: 'Stapu', body: 'Drawn in chalk, right at the gate.' },
  { id: 'penfight', title: 'Pen fight', body: 'Bring your best pen. It may not come home.' },
  { id: 'antakshari', title: 'Antakshari', body: 'House against house. Your last letter is their first.' },
  { id: 'bookcricket', title: 'Book cricket', body: 'Any fat textbook. The last digit is your runs.' },
];

/** The rules of gully cricket. Nobody ever wrote them down, and everybody has the same ones. */
export const GULLY_RULES: readonly Reason[] = [
  { id: 'tip', title: 'One tip, one hand', body: 'Catch it off one bounce, with one hand, and they are out.' },
  { id: 'house', title: 'Into a house is out', body: 'And whoever hit it has to ring the bell and ask for the ball.' },
  { id: 'bat', title: 'Whose bat, first bat', body: 'This was never up for discussion.' },
  { id: 'umpire', title: 'No umpire', body: 'The loudest person decides. Then everyone argues anyway.' },
];
