import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';

import { deleteTeam, listTeams, saveTeam } from '@/features/teams/services/team-service';
import type { TeamFormValues } from '@/features/teams/types/team-form';

export function useTeams(tournamentId: string) {
  return useQuery({ queryKey: ['teams', tournamentId], queryFn: () => listTeams(tournamentId) });
}

/** Team names also appear on players and standings, so those are refetched too. */
function useInvalidateTeams(tournamentId: string) {
  const queryClient = useQueryClient();
  return () => {
    queryClient.invalidateQueries({ queryKey: ['teams', tournamentId] });
    queryClient.invalidateQueries({ queryKey: ['players', tournamentId] });
    queryClient.invalidateQueries({ queryKey: ['standings', tournamentId] });
  };
}

export function useSaveTeam(tournamentId: string) {
  const onSuccess = useInvalidateTeams(tournamentId);
  return useMutation({
    mutationFn: ({ id, values }: { id?: string; values: TeamFormValues }) => saveTeam(tournamentId, id, values),
    onSuccess,
  });
}

export function useDeleteTeam(tournamentId: string) {
  const onSuccess = useInvalidateTeams(tournamentId);
  return useMutation({ mutationFn: deleteTeam, onSuccess });
}
