import { Stack, useLocalSearchParams } from 'expo-router';
import { useMemo, useState } from 'react';
import { ActivityIndicator, Pressable, RefreshControl, SectionList, Text, View } from 'react-native';

import { Button } from '@/components/ui/button';
import { TextField } from '@/components/ui/text-field';
import { Colors } from '@/constants/theme';
import { PlayerFormModal } from '@/features/players/components/player-form-modal';
import { usePlayers } from '@/features/players/hooks/use-players';
import type { Player } from '@/features/players/services/player-service';
import { useTeams } from '@/features/teams/hooks/use-teams';

export default function AdminPlayersScreen() {
  const { tournamentId } = useLocalSearchParams<{ tournamentId: string }>();
  const players = usePlayers(tournamentId);
  const teams = useTeams(tournamentId);
  const [search, setSearch] = useState('');
  const [editing, setEditing] = useState<Player | 'new' | null>(null);

  // Grouped by team, in team order; filtered by the search box (name or team).
  const sections = useMemo(() => {
    const query = search.trim().toLowerCase();
    return (teams.data ?? [])
      .map((team) => ({
        title: team.name,
        data: (players.data ?? []).filter(
          (p) =>
            p.team_id === team.id &&
            (!query || p.name.toLowerCase().includes(query) || team.name.toLowerCase().includes(query)),
        ),
      }))
      .filter((section) => section.data.length > 0);
  }, [players.data, teams.data, search]);

  const isPending = players.isPending || teams.isPending;
  const noTeams = teams.data?.length === 0;

  return (
    <>
      <Stack.Screen options={{ title: `Peserta (${players.data?.length ?? 0})` }} />
      <SectionList
        sections={sections}
        keyExtractor={(p) => p.id}
        contentContainerClassName="p-4"
        stickySectionHeadersEnabled={false}
        keyboardShouldPersistTaps="handled"
        refreshControl={
          <RefreshControl
            refreshing={players.isRefetching}
            onRefresh={() => {
              players.refetch();
              teams.refetch();
            }}
            colors={[Colors.maroon]}
          />
        }
        ListHeaderComponent={
          <View className="mb-2 gap-3">
            {noTeams ? (
              <Text className="rounded-xl bg-line/60 p-3 text-ink">
                Tambahkan tim / provinsi dulu sebelum menambah peserta.
              </Text>
            ) : (
              <Button label="+ Peserta baru" onPress={() => setEditing('new')} />
            )}
            <TextField label="Cari" placeholder="Nama peserta atau tim" value={search} onChangeText={setSearch} />
          </View>
        }
        renderSectionHeader={({ section }) => (
          <Text className="mb-2 mt-4 text-sm font-extrabold text-maroon">
            {section.title} · {section.data.length}
          </Text>
        )}
        ItemSeparatorComponent={() => <View className="h-2" />}
        ListEmptyComponent={
          isPending ? (
            <ActivityIndicator color={Colors.maroon} />
          ) : (
            <Text className="p-6 text-center text-muted">{search ? 'Tidak ada yang cocok.' : 'Belum ada peserta.'}</Text>
          )
        }
        renderItem={({ item }) => (
          <Pressable
            onPress={() => setEditing(item)}
            accessibilityRole="button"
            accessibilityHint="Edit atau hapus peserta"
            className="rounded-xl border border-line bg-white p-4 active:bg-line">
            <Text className="text-base text-ink">{item.name}</Text>
          </Pressable>
        )}
      />
      {editing && teams.data ? (
        <PlayerFormModal
          tournamentId={tournamentId}
          teams={teams.data}
          player={editing === 'new' ? undefined : editing}
          onClose={() => setEditing(null)}
        />
      ) : null}
    </>
  );
}
