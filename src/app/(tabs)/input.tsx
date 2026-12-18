import { useQueryClient } from '@tanstack/react-query';
import { useState } from 'react';
import { KeyboardAvoidingView, RefreshControl, ScrollView } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { BrandHeader } from '@/components/common/brand-header';
import { Colors } from '@/constants/theme';
import { MatchInput } from '@/features/matches/components/match-input';
import { TournamentPicker } from '@/features/tournaments/components/tournament-picker';
import { useSelectedTournament } from '@/features/tournaments/hooks/use-selected-tournament';

export default function InputScreen() {
  const { selected } = useSelectedTournament();
  const queryClient = useQueryClient();
  const [refreshing, setRefreshing] = useState(false);

  const refresh = async () => {
    setRefreshing(true);
    await queryClient.refetchQueries({ type: 'active' });
    setRefreshing(false);
  };

  return (
    <SafeAreaView className="flex-1 bg-canvas" edges={['top']}>
      <KeyboardAvoidingView behavior="padding" className="flex-1">
        <ScrollView
          contentContainerClassName="gap-4 p-4 pb-10"
          keyboardShouldPersistTaps="handled"
          refreshControl={<RefreshControl refreshing={refreshing} onRefresh={refresh} colors={[Colors.maroon]} />}>
          <BrandHeader subtitle="FORMULIR INPUT KOMPETISI" />
          <TournamentPicker />
          {selected ? <MatchInput key={selected.id} tournament={selected} /> : null}
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}
