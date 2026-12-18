import { useMutation, useQueryClient } from '@tanstack/react-query';

import { submitMatch } from '@/features/matches/services/match-service';

export function useSubmitMatch() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: submitMatch,
    onSettled: (_data, _error, { tournamentId }) => {
      // Also on error: a 23505 means someone else submitted this table meanwhile.
      queryClient.invalidateQueries({ queryKey: ['round-tables', tournamentId] });
      queryClient.invalidateQueries({ queryKey: ['table-detail', tournamentId] });
      queryClient.invalidateQueries({ queryKey: ['standings', tournamentId] });
      queryClient.invalidateQueries({ queryKey: ['draw-status', tournamentId] });
    },
  });
}
