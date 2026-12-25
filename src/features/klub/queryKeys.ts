export const klubKeys = {
  all: ['klub'] as const,
  me: () => [...klubKeys.all, 'me'] as const,
  stats: () => [...klubKeys.all, 'stats'] as const,
  vote: () => [...klubKeys.all, 'vote', 'current'] as const,
  chapters: () => [...klubKeys.all, 'chapters'] as const,
  meetups: () => [...klubKeys.all, 'meetups'] as const,
};
