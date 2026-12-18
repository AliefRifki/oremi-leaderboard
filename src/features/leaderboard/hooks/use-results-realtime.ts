import { useQueryClient } from '@tanstack/react-query';
import { useEffect } from 'react';

import { supabase } from '@/lib/supabase';

/**
 * Refetches standings and table status whenever any referee submits a table in this tournament.
 * Listens to matches only: its results are inserted in the same transaction, so they are visible
 * by the time the event arrives.
 */
export function useResultsRealtime(tournamentId: string | undefined) {
  const queryClient = useQueryClient();

  useEffect(() => {
    if (!tournamentId) return;
    const channel = supabase
      .channel(`matches:${tournamentId}`)
      .on(
        'postgres_changes',
        { event: 'INSERT', schema: 'public', table: 'matches', filter: `tournament_id=eq.${tournamentId}` },
        () => {
          queryClient.invalidateQueries({ queryKey: ['standings', tournamentId] });
          queryClient.invalidateQueries({ queryKey: ['round-tables', tournamentId] });
          queryClient.invalidateQueries({ queryKey: ['table-detail', tournamentId] });
          queryClient.invalidateQueries({ queryKey: ['draw-status', tournamentId] });
        },
      )
      .subscribe();
    return () => {
      supabase.removeChannel(channel);
    };
  }, [tournamentId, queryClient]);
}
