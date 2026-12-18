import { useQuery } from '@tanstack/react-query';

import { getTableDetail } from '@/features/matches/services/match-service';

export function useTableDetail(tournamentId: string | undefined, round: number, table: number | undefined) {
  return useQuery({
    queryKey: ['table-detail', tournamentId, round, table],
    queryFn: () => getTableDetail(tournamentId!, round, table!),
    enabled: tournamentId !== undefined && table !== undefined,
  });
}
