import { ActivityIndicator, Alert, Text, View } from 'react-native';

import { Button } from '@/components/ui/button';
import { Colors } from '@/constants/theme';
import { useDrawRound, useDrawStatus } from '@/features/draw/hooks/use-draw';
import type { RoundDrawStatus } from '@/features/draw/services/draw-service';
import { getDatabaseErrorMessage } from '@/utils/database-error';

type Props = { tournamentId: string; roundCount: number };

export function RoundDrawList({ tournamentId, roundCount }: Props) {
  const status = useDrawStatus(tournamentId, roundCount);
  const draw = useDrawRound(tournamentId);

  const confirmDraw = ({ round, tables }: RoundDrawStatus) => {
    Alert.alert(
      tables ? `Undi ulang Ronde ${round}?` : `Undi Ronde ${round}?`,
      tables
        ? 'Susunan meja ronde ini akan diganti dengan hasil undian baru. Pastikan wasit belum memakai susunan lama.'
        : 'Peserta akan diacak ke meja berisi 4 orang, tanpa dua peserta dari tim yang sama di satu meja.',
      [
        { text: 'Batal', style: 'cancel' },
        { text: tables ? 'Undi ulang' : 'Undi', onPress: () => draw.mutate(round) },
      ],
    );
  };

  if (status.isPending) return <ActivityIndicator color={Colors.maroon} />;
  if (status.error) {
    return <Text className="rounded-xl bg-red-50 p-3 text-red-800">{getDatabaseErrorMessage(status.error)}</Text>;
  }

  return (
    <View className="gap-3">
      {draw.isError ? (
        <Text accessibilityRole="alert" className="rounded-xl bg-red-50 p-3 text-red-800">
          {getDatabaseErrorMessage(draw.error)}
        </Text>
      ) : null}
      {status.data.map((r) => {
        const locked = r.submitted > 0;
        const isDrawing = draw.isPending && draw.variables === r.round;
        return (
          <View key={r.round} className="gap-3 rounded-2xl border border-line bg-white p-4">
            <View className="flex-row items-center justify-between">
              <Text className="text-base font-extrabold text-maroon">Ronde {r.round}</Text>
              <Text className="text-sm text-muted">
                {r.tables === 0 ? 'Belum diundi' : `${r.tables} meja · ${r.submitted}/${r.tables} hasil masuk`}
              </Text>
            </View>
            {locked ? (
              <Text className="text-sm text-muted">Sudah ada hasil, jadi undian ronde ini terkunci.</Text>
            ) : (
              <Button
                label={r.tables ? 'Undi ulang' : 'Undi meja'}
                variant={r.tables ? 'outline' : 'primary'}
                onPress={() => confirmDraw(r)}
                loading={isDrawing}
                disabled={draw.isPending && !isDrawing}
              />
            )}
          </View>
        );
      })}
    </View>
  );
}
