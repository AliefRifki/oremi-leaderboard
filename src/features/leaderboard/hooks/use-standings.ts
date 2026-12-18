import { useQuery } from '@tanstack/react-query';

import { getStandings, type StandingsKind } from '@/features/leaderboard/services/standings-service';

export function useStandings(tournamentId: string | undefined, kind: StandingsKind) {
  return useQuery({
    queryKey: ['standings', tournamentId, kind],
    queryFn: () => getStandings(tournamentId!, kind),
    enabled: tournamentId !== undefined,
  });
}
