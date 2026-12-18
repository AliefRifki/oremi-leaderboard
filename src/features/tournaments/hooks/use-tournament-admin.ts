import { useMutation, useQueryClient } from '@tanstack/react-query';

import { deleteTournament, saveTournament } from '@/features/tournaments/services/tournament-service';
import type { TournamentFormValues } from '@/features/tournaments/types/tournament-form';

export function useSaveTournament() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, values }: { id?: string; values: TournamentFormValues }) => saveTournament(id, values),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['tournaments'] }),
  });
}

export function useDeleteTournament() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: deleteTournament,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['tournaments'] }),
  });
}
