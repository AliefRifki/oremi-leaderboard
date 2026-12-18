import { Stack, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { ActivityIndicator, FlatList, Pressable, RefreshControl, Text } from 'react-native';

import { Button } from '@/components/ui/button';
import { Colors } from '@/constants/theme';
import { TeamFormModal } from '@/features/teams/components/team-form-modal';
import { useTeams } from '@/features/teams/hooks/use-teams';
import type { Team } from '@/features/teams/services/team-service';

export default function AdminTeamsScreen() {
  const { tournamentId } = useLocalSearchParams<{ tournamentId: string }>();
  const teams = useTeams(tournamentId);
  // null = closed, 'new' = create, Team = edit
  const [editing, setEditing] = useState<Team | 'new' | null>(null);

  return (
    <>
      <Stack.Screen options={{ title: 'Tim / provinsi' }} />
      <FlatList
        data={teams.data ?? []}
        keyExtractor={(t) => t.id}
        contentContainerClassName="gap-2 p-4"
        refreshControl={
          <RefreshControl refreshing={teams.isRefetching} onRefresh={() => void teams.refetch()} colors={[Colors.maroon]} />
        }
        ListHeaderComponent={<Button label="+ Tim / provinsi baru" onPress={() => setEditing('new')} />}
        ListEmptyComponent={
          teams.isPending ? (
            <ActivityIndicator color={Colors.maroon} />
          ) : (
            <Text className="p-6 text-center text-muted">Belum ada tim / provinsi.</Text>
          )
        }
        renderItem={({ item }) => (
          <Pressable
            onPress={() => setEditing(item)}
            accessibilityRole="button"
            accessibilityHint="Edit atau hapus tim"
            className="rounded-xl border border-line bg-white p-4 active:bg-line">
            <Text className="text-base font-bold text-ink">{item.name}</Text>
          </Pressable>
        )}
      />
      {editing ? (
        <TeamFormModal
          tournamentId={tournamentId}
          team={editing === 'new' ? undefined : editing}
          onClose={() => setEditing(null)}
        />
      ) : null}
    </>
  );
}
