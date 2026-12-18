import { Link, Stack } from 'expo-router';
import { useState } from 'react';
import { ActivityIndicator, FlatList, Pressable, RefreshControl, Text, View } from 'react-native';

import { Button } from '@/components/ui/button';
import { Colors } from '@/constants/theme';
import { TournamentFormModal } from '@/features/tournaments/components/tournament-form-modal';
import { useTournaments } from '@/features/tournaments/hooks/use-selected-tournament';

export default function AdminTournamentsScreen() {
  const tournaments = useTournaments();
  const [creating, setCreating] = useState(false);

  return (
    <>
      <Stack.Screen options={{ title: 'Kelola turnamen' }} />
      <FlatList
        data={tournaments.data ?? []}
        keyExtractor={(t) => t.id}
        contentContainerClassName="gap-3 p-4"
        refreshControl={
          <RefreshControl
            refreshing={tournaments.isRefetching}
            onRefresh={() => void tournaments.refetch()}
            colors={[Colors.maroon]}
          />
        }
        ListHeaderComponent={<Button label="+ Turnamen baru" onPress={() => setCreating(true)} />}
        ListEmptyComponent={
          tournaments.isPending ? (
            <ActivityIndicator color={Colors.maroon} />
          ) : (
            <Text className="p-6 text-center text-muted">Belum ada turnamen.</Text>
          )
        }
        renderItem={({ item }) => (
          <Link href={{ pathname: '/admin/[tournamentId]', params: { tournamentId: item.id } }} asChild>
            <Pressable
              accessibilityRole="button"
              className="flex-row items-center justify-between rounded-xl border border-line bg-white p-4 active:bg-line">
              <View className="flex-1">
                <Text className="text-base font-bold text-ink">{item.name}</Text>
                <Text className="text-sm text-muted">{item.round_count} ronde</Text>
              </View>
              <Text className="text-xl text-muted">›</Text>
            </Pressable>
          </Link>
        )}
      />
      {creating ? <TournamentFormModal onClose={() => setCreating(false)} /> : null}
    </>
  );
}
