import { useQuery } from '@tanstack/react-query';

import { getRoundTables } from '@/features/matches/services/match-service';

export function useRoundTables(tournamentId: string | undefined, round: number) {
  return useQuery({
    queryKey: ['round-tables', tournamentId, round],
    queryFn: () => getRoundTables(tournamentId!, round),
    enabled: tournamentId !== undefined,
  });
}
