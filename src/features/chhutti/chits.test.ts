import { callOut, isOpen, openTable, play, ROLE_IDS, shuffleRoles, yourRole } from './chits';

const total = (scores: Record<string, number>): number => Object.values(scores).reduce((sum, points) => sum + points, 0);

describe('Raja Mantri Chor Sipahi', () => {
  it('always deals one of each', () => {
    expect(shuffleRoles(() => 0.4).sort()).toEqual([...ROLE_IDS].sort());
  });

  it('lets the Mantri guess, and pays for a right answer', () => {
    const table = play(openTable(['raja', 'mantri', 'sipahi', 'chor']), { type: 'pick', chit: 1, isLucky: false });
    expect(table.phase).toBe('guess');
    expect(table.chits.map((chit) => isOpen(table, chit))).toEqual([true, true, false, false]);
    const done = play(table, { type: 'guess', chit: 3 });
    expect(done.scores).toEqual({ you: 800, chai: 1000, auto: 500, rocket: 0 });
    expect(callOut(done)).toMatch(/Caught/);
  });

  it('gives the points to the chor when the Mantri is wrong', () => {
    const table = play(openTable(['raja', 'mantri', 'sipahi', 'chor']), { type: 'pick', chit: 1, isLucky: false });
    expect(play(table, { type: 'guess', chit: 2 }).scores).toEqual({ you: 0, chai: 1000, auto: 500, rocket: 800 });
  });

  it('ignores a guess at an open chit, and a second pick', () => {
    const table = play(openTable(['raja', 'mantri', 'sipahi', 'chor']), { type: 'pick', chit: 1, isLucky: false });
    expect(play(table, { type: 'guess', chit: 0 })).toBe(table);
    expect(play(table, { type: 'pick', chit: 2, isLucky: true })).toBe(table);
  });

  it('settles the round at once when someone else is the Mantri, and keeps score across rounds', () => {
    const first = play(openTable(['chor', 'mantri', 'sipahi', 'raja']), { type: 'pick', chit: 0, isLucky: false });
    expect([first.phase, yourRole(first), first.scores.you]).toEqual(['done', 'chor', 800]);
    const second = play(play(first, { type: 'deal', roles: ['raja', 'chor', 'mantri', 'sipahi'] }), { type: 'pick', chit: 0, isLucky: true });
    expect(second.scores.you).toBe(1800);
    expect(total(second.scores)).toBe(4600);
  });
});
