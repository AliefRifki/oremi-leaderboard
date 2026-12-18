import { useState, type ReactElement } from 'react';
import { ActivityIndicator, FlatList, Pressable, RefreshControl, Text, View } from 'react-native';

import { Colors } from '@/constants/theme';
import { useResultsRealtime } from '@/features/leaderboard/hooks/use-results-realtime';
import { useStandings } from '@/features/leaderboard/hooks/use-standings';
import type { Standing, StandingsKind } from '@/features/leaderboard/services/standings-service';

type LeaderboardProps = {
  tournamentId: string | undefined;
  /** Rendered above the standings, inside the same scroll view. */
  header: ReactElement;
  onRefresh: () => void;
};

export function Leaderboard({ tournamentId, header, onRefresh }: LeaderboardProps) {
  const [kind, setKind] = useState<StandingsKind>('players');
  const standings = useStandings(tournamentId, kind);
  useResultsRealtime(tournamentId);

  const rows = standings.data ?? [];
  const leaders = rows.filter((row) => row.rank === 1);

  return (
    <FlatList
      data={rows}
      keyExtractor={(row) => row.id}
      contentContainerClassName="gap-2 p-4"
      refreshControl={
        <RefreshControl
          refreshing={standings.isRefetching}
          onRefresh={() => {
            onRefresh();
            standings.refetch();
          }}
          colors={[Colors.maroon]}
        />
      }
      ListHeaderComponent={
        <View className="mb-2 gap-4">
          {header}
          {tournamentId ? (
            <>
              <View className="flex-row rounded-xl border border-line bg-white p-1" accessibilityRole="tablist">
                <KindTab label="Individu" active={kind === 'players'} onPress={() => setKind('players')} />
                <KindTab label="Tim / Provinsi" active={kind === 'teams'} onPress={() => setKind('teams')} />
              </View>
              <View className="flex-row gap-2">
                <Stat label={kind === 'players' ? 'Total peserta' : 'Total tim'} value={String(rows.length)} />
                <Stat label="Poin tertinggi" value={leaders[0] ? String(leaders[0].totalPoints) : '—'} />
                <Stat label="Pemimpin" value={leaders.map((l) => l.name).join(', ') || '—'} small />
              </View>
            </>
          ) : null}
        </View>
      }
      ListEmptyComponent={
        !tournamentId ? undefined : standings.isPending ? (
          <ActivityIndicator color={Colors.maroon} />
        ) : standings.error ? (
          <Text className="rounded-xl bg-red-50 p-3 text-red-800">Gagal memuat leaderboard. Tarik untuk memuat ulang.</Text>
        ) : (
          <Text className="rounded-xl border border-dashed border-line p-6 text-center text-muted">
            Data leaderboard masih kosong.
          </Text>
        )
      }
      renderItem={({ item }) => <StandingRow row={item} />}
    />
  );
}

function StandingRow({ row }: { row: Standing }) {
  const podium = row.rank <= 3;
  return (
    <View className="flex-row items-center gap-3 rounded-xl border border-line bg-white p-3">
      <View className={`h-10 w-10 items-center justify-center rounded-full ${podium ? 'bg-maroon' : 'bg-canvas'}`}>
        <Text className={`text-base font-extrabold ${podium ? 'text-white' : 'text-maroon'}`}>{row.rank}</Text>
      </View>
      <View className="flex-1">
        <Text className="text-base font-bold text-ink" numberOfLines={1}>
          {row.name}
        </Text>
        <Text className="text-xs text-muted" numberOfLines={1}>
          {row.detail} · WIN {row.wins} · Penalty {row.penaltyPoints ? `-${row.penaltyPoints}` : 0}
        </Text>
      </View>
      <Text className="text-xl font-extrabold text-maroon" accessibilityLabel={`${row.totalPoints} poin`}>
        {row.totalPoints}
      </Text>
    </View>
  );
}

function KindTab({ label, active, onPress }: { label: string; active: boolean; onPress: () => void }) {
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="tab"
      accessibilityState={{ selected: active }}
      className={`min-h-[44px] flex-1 items-center justify-center rounded-lg ${active ? 'bg-maroon' : ''}`}>
      <Text className={`font-bold ${active ? 'text-white' : 'text-maroon'}`}>{label}</Text>
    </Pressable>
  );
}

function Stat({ label, value, small = false }: { label: string; value: string; small?: boolean }) {
  return (
    <View className="flex-1 rounded-xl border border-line bg-white p-3">
      <Text className="text-xs font-bold text-muted">{label}</Text>
      <Text className={`font-extrabold text-maroon ${small ? 'text-sm' : 'text-2xl'}`} numberOfLines={2}>
        {value}
      </Text>
    </View>
  );
}
