/** Raja Mantri Chor Sipahi: four folded chits, four players. The Mantri has to work out who the chor is. */
export const ROLE_IDS = ['raja', 'mantri', 'sipahi', 'chor'] as const;
export type RoleId = (typeof ROLE_IDS)[number];

/** `look` holds full Tailwind classes, so the compiler finds them. */
export const ROLES: Record<RoleId, { name: string; points: number; look: string }> = {
  raja: { name: 'Raja', points: 1000, look: 'bg-lamp text-night-deep' },
  mantri: { name: 'Mantri', points: 800, look: 'bg-chalk text-night-deep' },
  sipahi: { name: 'Sipahi', points: 500, look: 'bg-dust text-night-deep' },
  chor: { name: 'Chor', points: 0, look: 'bg-night-deep text-lamp ring-2 ring-inset ring-lamp' },
};

/** You, against three of the houses. */
export const PLAYER_IDS = ['you', 'chai', 'auto', 'rocket'] as const;
export type PlayerId = (typeof PLAYER_IDS)[number];
export const PLAYER_NAMES: Record<PlayerId, string> = { you: 'You', chai: 'Chai', auto: 'Auto', rocket: 'Rocket' };

export interface Chit {
  role: RoleId;
  owner: PlayerId | null;
}
export interface Table {
  /** pick: choose a chit. guess: you are the Mantri. done: everything is open. */
  phase: 'pick' | 'guess' | 'done';
  chits: readonly Chit[];
  /** Whether the Mantri found the chor. Known only when the round is done. */
  isCaught: boolean;
  scores: Record<PlayerId, number>;
}

export type Move =
  | { type: 'pick'; chit: number; /** Whether the other Mantri would guess right, if it comes to that. */ isLucky: boolean }
  | { type: 'guess'; chit: number }
  | { type: 'deal'; roles: readonly RoleId[] };

export function shuffleRoles(random: () => number = Math.random): RoleId[] {
  const roles = [...ROLE_IDS];
  for (let i = roles.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1));
    [roles[i], roles[j]] = [roles[j] as RoleId, roles[i] as RoleId];
  }
  return roles;
}

/** Two folded chits are left when the other Mantri guesses, so they are right half the time. */
export const isLuckyGuess = (random: () => number = Math.random): boolean => random() < 0.5;

const deal = (roles: readonly RoleId[]): Chit[] => roles.map((role) => ({ role, owner: null }));

export function openTable(roles: readonly RoleId[]): Table {
  return { phase: 'pick', chits: deal(roles), isCaught: false, scores: { you: 0, chai: 0, auto: 0, rocket: 0 } };
}

/** A wrong guess hands the Mantri's points to the chor. */
export function pointsFor(role: RoleId, isCaught: boolean): number {
  if (isCaught || role === 'raja' || role === 'sipahi') return ROLES[role].points;
  return role === 'chor' ? ROLES.mantri.points : 0;
}

function finish(table: Table, isCaught: boolean): Table {
  const scores = { ...table.scores };
  table.chits.forEach(({ role, owner }) => {
    if (owner) scores[owner] += pointsFor(role, isCaught);
  });
  return { ...table, phase: 'done', isCaught, scores };
}

export const yourRole = (table: Table): RoleId | undefined => table.chits.find((chit) => chit.owner === 'you')?.role;

/** The Raja and the Mantri show themselves at once. The other two stay folded until the guess. */
export function isOpen(table: Table, chit: Chit): boolean {
  return table.phase === 'done' || (table.phase === 'guess' && (chit.role === 'raja' || chit.role === 'mantri'));
}

export function play(table: Table, move: Move): Table {
  if (move.type === 'deal') return table.phase === 'done' ? { ...table, phase: 'pick', chits: deal(move.roles), isCaught: false } : table;
  const chosen = table.chits[move.chit];
  if (!chosen || table.phase === 'done') return table;

  if (move.type === 'guess') {
    if (table.phase !== 'guess' || isOpen(table, chosen)) return table;
    return finish(table, chosen.role === 'chor');
  }
  if (table.phase !== 'pick') return table;
  const others = PLAYER_IDS.filter((id) => id !== 'you');
  const chits = table.chits.map((chit, i): Chit => ({ ...chit, owner: i === move.chit ? 'you' : (others.shift() ?? null) }));
  const next: Table = { ...table, chits };
  return chosen.role === 'mantri' ? { ...next, phase: 'guess' } : finish(next, move.isLucky);
}

/** What the table says after each move. */
export function callOut(table: Table): string {
  if (table.phase === 'pick') return 'Four chits. Pick one.';
  if (table.phase === 'guess') return 'You are the Mantri. So, who is the Chor?';
  const [right, wrong] = {
    raja: ['You are Raja. 1000, for doing nothing at all.', 'You are Raja. 1000, and the Chor got away.'],
    mantri: ['Caught. 800 to you.', 'Wrong one. The Chor takes your 800.'],
    sipahi: ['Sipahi. 500, and the Chor is caught.', 'Sipahi. 500, though the Mantri pointed at you.'],
    chor: ['Chor, and caught. Zero.', 'Chor, and nobody guessed. 800 to you.'],
  }[yourRole(table) ?? 'raja'] as [string, string];
  return table.isCaught ? right : wrong;
}
