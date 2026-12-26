import { useMutation, useQuery, useQueryClient, type UseMutationResult, type UseQueryResult } from '@tanstack/react-query';
import { toast } from 'sonner';
import { toUserMessage } from '@/api/errors';
import { env } from '@/config/env';
import { formatMemberNumber } from '@/lib/format';
import { backCity, castBallot, fetchChapters, fetchCurrentVote, fetchKlubStats, fetchMe, fetchMeetups, joinKlub, rsvpMeetup, subscribe } from './api';
import { klubKeys } from './queryKeys';
import type { Chapters, JoinRequest, KlubStats, Meetup, Meetups, Member, SubscribeRequest, Vote } from './schemas';

export function useMe(): UseQueryResult<Member | null> {
  return useQuery({ queryKey: klubKeys.me(), queryFn: ({ signal }) => fetchMe(signal) });
}

export function useKlubStats(): UseQueryResult<KlubStats> {
  return useQuery({ queryKey: klubKeys.stats(), queryFn: ({ signal }) => fetchKlubStats(signal) });
}

export function useJoinKlub(): UseMutationResult<Member, Error, JoinRequest> {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: joinKlub,
    onSuccess: (member) => {
      // A preview saves nobody, so nobody gets a number. The form says so.
      if (env.isPreview) return;
      queryClient.setQueryData(klubKeys.me(), member);
      void queryClient.invalidateQueries({ queryKey: klubKeys.all });
      toast.success(`Welcome to the Klub. You're ${formatMemberNumber(member.number)}.`);
    },
  });
}

export function useCurrentVote(): UseQueryResult<Vote> {
  return useQuery({ queryKey: klubKeys.vote(), queryFn: ({ signal }) => fetchCurrentVote(signal) });
}

export function useCastBallot(voteId: string): UseMutationResult<Vote, Error, string> {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (optionId: string) => castBallot(voteId, optionId),
    onSuccess: (vote) => {
      queryClient.setQueryData(klubKeys.vote(), vote);
      toast.success('Vote counted. One per member number.');
    },
    onError: (error) => toast.error(toUserMessage(error)),
  });
}

export function useChapters(): UseQueryResult<Chapters> {
  return useQuery({ queryKey: klubKeys.chapters(), queryFn: ({ signal }) => fetchChapters(signal) });
}

export function useBackCity(): UseMutationResult<Chapters, Error, string> {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: backCity,
    onSuccess: (chapters) => {
      queryClient.setQueryData(klubKeys.chapters(), chapters);
      toast.success('You backed it. We will tell you when it hits 50.');
    },
    onError: (error) => toast.error(toUserMessage(error)),
  });
}

export function useMeetups(): UseQueryResult<Meetups> {
  return useQuery({ queryKey: klubKeys.meetups(), queryFn: ({ signal }) => fetchMeetups(signal) });
}

export function useRsvpMeetup(): UseMutationResult<Meetup, Error, string> {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: rsvpMeetup,
    onSuccess: (meetup) => {
      queryClient.setQueryData<Meetups>(klubKeys.meetups(), (current) =>
        current ? { meetups: current.meetups.map((item) => (item.id === meetup.id ? meetup : item)) } : current,
      );
      toast.success(`You're going. The meeting point comes in your chapter's WhatsApp group.`);
    },
    onError: (error) => {
      toast.error(toUserMessage(error));
      // The spot count may have moved (full, or already claimed in another tab): show the server's truth.
      void queryClient.invalidateQueries({ queryKey: klubKeys.meetups() });
    },
  });
}

export function useSubscribe(): UseMutationResult<{ ok: true }, Error, SubscribeRequest> {
  return useMutation({ mutationFn: subscribe });
}
