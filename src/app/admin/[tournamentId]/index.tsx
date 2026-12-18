import { Link, router, Stack, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { ActivityIndicator, Alert, Pressable, ScrollView, Text, View } from 'react-native';

import { Button } from '@/components/ui/button';
import { Colors } from '@/constants/theme';
import { usePlayers } from '@/features/players/hooks/use-players';
import { useTeams } from '@/features/teams/hooks/use-teams';
import { TournamentFormModal } from '@/features/tournaments/components/tournament-form-modal';
import { useTournament } from '@/features/tournaments/hooks/use-selected-tournament';
import { useDeleteTournament } from '@/features/tournaments/hooks/use-tournament-admin';
import { getDatabaseErrorMessage } from '@/utils/database-error';

export default function AdminTournamentScreen() {
  const { tournamentId } = useLocalSearchParams<{ tournamentId: string }>();
  const { tournament, isPending } = useTournament(tournamentId);
  const teams = useTeams(tournamentId);
  const players = usePlayers(tournamentId);
  const remove = useDeleteTournament();
  const [editing, setEditing] = useState(false);

  if (isPending) return <ActivityIndicator className="mt-8" color={Colors.maroon} />;
  if (!tournament) return <Text className="p-4 text-muted">Turnamen tidak ditemukan.</Text>;

  const confirmDelete = () =>
    Alert.alert('Hapus turnamen?', `Hapus "${tournament.name}"? Hanya bisa jika belum ada tim.`, [
      { text: 'Batal', style: 'cancel' },
      {
        text: 'Hapus',
        style: 'destructive',
        onPress: () => remove.mutate(tournament.id, { onSuccess: () => router.back() }),
      },
    ]);

  const sections = [
    { href: 'teams', label: 'Tim / provinsi', detail: `${teams.data?.length ?? '…'} tim` },
    { href: 'players', label: 'Peserta', detail: `${players.data?.length ?? '…'} peserta` },
    { href: 'draw', label: 'Undian meja', detail: `${tournament.round_count} ronde` },
  ] as const;

  return (
    <ScrollView contentContainerClassName="gap-4 p-4">
      <Stack.Screen options={{ title: tournament.name }} />

      <View className="gap-1 rounded-2xl border border-line bg-white p-4">
        <Text className="text-lg font-extrabold text-maroon">{tournament.name}</Text>
        <Text className="text-muted">{tournament.round_count} ronde</Text>
      </View>

      {sections.map((s) => (
        <Link
          key={s.href}
          href={{ pathname: `/admin/[tournamentId]/${s.href}`, params: { tournamentId } }}
          asChild>
          <Pressable
            accessibilityRole="button"
            className="flex-row items-center justify-between rounded-xl border border-line bg-white p-4 active:bg-line">
            <View>
              <Text className="text-base font-bold text-ink">{s.label}</Text>
              <Text className="text-sm text-muted">{s.detail}</Text>
            </View>
            <Text className="text-xl text-muted">›</Text>
          </Pressable>
        </Link>
      ))}

      <Button label="Edit nama / jumlah ronde" variant="outline" onPress={() => setEditing(true)} />
      {remove.isError ? (
        <Text accessibilityRole="alert" className="rounded-xl bg-red-50 p-3 text-red-800">
          {getDatabaseErrorMessage(remove.error, {
            '23503': 'Turnamen ini masih punya tim/peserta, jadi tidak bisa dihapus.',
          })}
        </Text>
      ) : null}
      <Button label="Hapus turnamen" variant="outline" onPress={confirmDelete} loading={remove.isPending} />

      {editing ? <TournamentFormModal tournament={tournament} onClose={() => setEditing(false)} /> : null}
    </ScrollView>
  );
}
