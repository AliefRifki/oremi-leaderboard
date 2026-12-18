import { useQuery } from '@tanstack/react-query';

import { listTournaments } from '@/features/tournaments/services/tournament-service';
import { useTournamentStore } from '@/stores/tournament-store';

export function useTournaments() {
  return useQuery({ queryKey: ['tournaments'], queryFn: listTournaments });
}

/** The tournament the user picked, falling back to the newest one (also when the pick was deleted). */
export function useSelectedTournament() {
  const tournaments = useTournaments();
  const selectedId = useTournamentStore((state) => state.selectedId);
  const selected = tournaments.data?.find((t) => t.id === selectedId) ?? tournaments.data?.[0];
  return { ...tournaments, selected };
}

export function useTournament(id: string) {
  const tournaments = useTournaments();
  return { ...tournaments, tournament: tournaments.data?.find((t) => t.id === id) };
}
