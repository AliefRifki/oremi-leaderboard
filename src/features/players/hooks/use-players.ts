import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';

import { deletePlayer, listPlayers, savePlayer } from '@/features/players/services/player-service';
import type { PlayerFormValues } from '@/features/players/types/player-form';

export function usePlayers(tournamentId: string) {
  return useQuery({ queryKey: ['players', tournamentId], queryFn: () => listPlayers(tournamentId) });
}

function useInvalidatePlayers(tournamentId: string) {
  const queryClient = useQueryClient();
  return () => {
    queryClient.invalidateQueries({ queryKey: ['players', tournamentId] });
    queryClient.invalidateQueries({ queryKey: ['standings', tournamentId] });
    queryClient.invalidateQueries({ queryKey: ['draw-status', tournamentId] });
  };
}

export function useSavePlayer(tournamentId: string) {
  const onSuccess = useInvalidatePlayers(tournamentId);
  return useMutation({
    mutationFn: ({ id, values }: { id?: string; values: PlayerFormValues }) => savePlayer(tournamentId, id, values),
    onSuccess,
  });
}

export function useDeletePlayer(tournamentId: string) {
  const onSuccess = useInvalidatePlayers(tournamentId);
  return useMutation({ mutationFn: deletePlayer, onSuccess });
}
