import { useMutation, useQuery, useQueryClient, type UseMutationResult, type UseQueryResult } from '@tanstack/react-query';
import { toast } from 'sonner';
import { toUserMessage } from '@/api/errors';
import { fetchBuilds, shareBuild, upvoteBuild } from './api';
import { communityKeys } from './queryKeys';
import type { BuildSort, CommunityBuild, ShareBuildRequest } from './schemas';

export function useBuilds(sort: BuildSort): UseQueryResult<CommunityBuild[]> {
  return useQuery({ queryKey: communityKeys.buildList(sort), queryFn: ({ signal }) => fetchBuilds(sort, signal) });
}

type Snapshot = Array<[readonly unknown[], CommunityBuild[] | undefined]>;

/** Optimistic upvote across every cached list; rolls back and says so if the server refuses. */
export function useUpvoteBuild(): UseMutationResult<CommunityBuild, Error, string, { snapshot: Snapshot }> {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: upvoteBuild,
    onMutate: async (buildId) => {
      await queryClient.cancelQueries({ queryKey: communityKeys.builds() });
      const snapshot = queryClient.getQueriesData<CommunityBuild[]>({ queryKey: communityKeys.builds() });
      queryClient.setQueriesData<CommunityBuild[]>({ queryKey: communityKeys.builds() }, (list) =>
        list?.map((build) => (build.id === buildId ? { ...build, upvotes: build.upvotes + 1, hasUpvoted: true } : build)),
      );
      return { snapshot };
    },
    onError: (error, _buildId, context) => {
      context?.snapshot.forEach(([key, data]) => queryClient.setQueryData(key, data));
      toast.error(toUserMessage(error));
    },
    onSettled: () => queryClient.invalidateQueries({ queryKey: communityKeys.builds() }),
  });
}

export function useShareBuild(): UseMutationResult<CommunityBuild, Error, ShareBuildRequest> {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: shareBuild,
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: communityKeys.builds() });
      toast.success('Shared with the Klub. Upvotes decide what we make next.');
    },
  });
}
