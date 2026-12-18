import { ActivityIndicator, Text, View } from 'react-native';

import { SelectField } from '@/components/ui/select-field';
import { Colors } from '@/constants/theme';
import { useSelectedTournament } from '@/features/tournaments/hooks/use-selected-tournament';
import { useTournamentStore } from '@/stores/tournament-store';

export function TournamentPicker() {
  const { data, selected, isPending, error } = useSelectedTournament();
  const select = useTournamentStore((state) => state.select);

  if (isPending) return <ActivityIndicator color={Colors.maroon} />;
  if (error) {
    return <Text className="rounded-xl bg-red-50 p-3 text-red-800">Gagal memuat turnamen. Tarik untuk memuat ulang.</Text>;
  }
  if (data.length === 0) {
    return (
      <View className="rounded-xl bg-line/60 p-3">
        <Text className="text-ink">Belum ada turnamen, atau akun ini belum diberi akses. Hubungi admin.</Text>
      </View>
    );
  }

  return (
    <SelectField
      label="Turnamen"
      value={selected?.id}
      onChange={select}
      options={data.map((t) => ({ value: t.id, label: t.name }))}
    />
  );
}
