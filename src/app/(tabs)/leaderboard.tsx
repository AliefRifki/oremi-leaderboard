import { SafeAreaView } from 'react-native-safe-area-context';

import { BrandHeader } from '@/components/common/brand-header';
import { Leaderboard } from '@/features/leaderboard/components/leaderboard';
import { TournamentPicker } from '@/features/tournaments/components/tournament-picker';
import { useSelectedTournament } from '@/features/tournaments/hooks/use-selected-tournament';

export default function LeaderboardScreen() {
  const { selected, refetch } = useSelectedTournament();

  return (
    <SafeAreaView className="flex-1 bg-canvas" edges={['top']}>
      <Leaderboard
        key={selected?.id}
        tournamentId={selected?.id}
        onRefresh={refetch}
        header={
          <>
            <BrandHeader subtitle="LEADERBOARD PESERTA" />
            <TournamentPicker />
          </>
        }
      />
    </SafeAreaView>
  );
}
