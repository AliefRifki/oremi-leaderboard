import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';

import { drawRound, getDrawStatus } from '@/features/draw/services/draw-service';

export function useDrawStatus(tournamentId: string, roundCount: number) {
  return useQuery({
    queryKey: ['draw-status', tournamentId, roundCount],
    queryFn: () => getDrawStatus(tournamentId, roundCount),
    // Results usually come from referees on other phones: always recount when the screen opens.
    refetchOnMount: 'always',
  });
}

export function useDrawRound(tournamentId: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (round: number) => drawRound(tournamentId, round),
    onSettled: () => {
      queryClient.invalidateQueries({ queryKey: ['draw-status', tournamentId] });
      queryClient.invalidateQueries({ queryKey: ['round-tables', tournamentId] });
      queryClient.invalidateQueries({ queryKey: ['table-detail', tournamentId] });
    },
  });
}
