import { Stack, useLocalSearchParams } from 'expo-router';
import { ActivityIndicator, ScrollView, Text } from 'react-native';

import { Colors } from '@/constants/theme';
import { RoundDrawList } from '@/features/draw/components/round-draw-list';
import { useTournament } from '@/features/tournaments/hooks/use-selected-tournament';

export default function AdminDrawScreen() {
  const { tournamentId } = useLocalSearchParams<{ tournamentId: string }>();
  const { tournament, isPending } = useTournament(tournamentId);

  return (
    <ScrollView contentContainerClassName="gap-4 p-4">
      <Stack.Screen options={{ title: 'Undian meja' }} />
      <Text className="text-sm text-muted">
        Jumlah peserta harus kelipatan 4. Undian bisa diulang selama ronde itu belum punya hasil.
      </Text>
      {isPending ? (
        <ActivityIndicator color={Colors.maroon} />
      ) : tournament ? (
        <RoundDrawList tournamentId={tournamentId} roundCount={tournament.round_count} />
      ) : (
        <Text className="text-muted">Turnamen tidak ditemukan.</Text>
      )}
    </ScrollView>
  );
}
