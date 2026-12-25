import type { BuildSort } from './schemas';

export const communityKeys = {
  all: ['community'] as const,
  builds: () => [...communityKeys.all, 'builds'] as const,
  buildList: (sort: BuildSort) => [...communityKeys.builds(), sort] as const,
};
