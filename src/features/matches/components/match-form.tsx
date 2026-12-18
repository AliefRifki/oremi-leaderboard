import { zodResolver } from '@hookform/resolvers/zod';
import { Controller, useForm, useWatch } from 'react-hook-form';
import { Alert, Text, View } from 'react-native';

import { Button } from '@/components/ui/button';
import { PhotoPicker } from '@/features/matches/components/photo-picker';
import { PlayerResultCard } from '@/features/matches/components/player-result-card';
import { useSubmitMatch } from '@/features/matches/hooks/use-submit-match';
import { getMatchErrorMessage, type TableSeating } from '@/features/matches/services/match-service';
import { matchFormSchema, NO_PENALTIES, tableLabel, type MatchFormValues } from '@/features/matches/types/match-form';

type MatchFormProps = {
  tournamentId: string;
  round: number;
  table: number;
  seatings: TableSeating[];
};

/** Mount with a key per tournament/round/table so the form starts fresh for each table. */
export function MatchForm({ tournamentId, round, table, seatings }: MatchFormProps) {
  const submitMatch = useSubmitMatch();
  const { control, handleSubmit, formState } = useForm<MatchFormValues>({
    resolver: zodResolver(matchFormSchema),
    defaultValues: {
      results: seatings.map((s) => ({ playerId: s.playerId, penalties: NO_PENALTIES, note: '' })),
    },
  });
  const results = useWatch({ control, name: 'results' });
  const winnerIndex = results.findIndex((r) => r.remainingCards === 0);
  const tableError = formState.errors.results?.root?.message ?? formState.errors.results?.message;
  const isBusy = submitMatch.isPending;

  const confirmAndSubmit = (values: MatchFormValues) => {
    Alert.alert(
      'Kirim hasil?',
      `${tableLabel(table)}, Ronde ${round}. Hasil yang sudah dikirim terkunci dan tidak bisa diubah.`,
      [
        { text: 'Periksa lagi', style: 'cancel' },
        {
          text: 'Kirim',
          onPress: () =>
            submitMatch.mutate(
              { ...values, tournamentId, round, table },
              { onSuccess: () => Alert.alert('Terkirim', `Hasil ${tableLabel(table)}, Ronde ${round} tersimpan.`) },
            ),
        },
      ],
    );
  };

  // Called without the native event: React Hook Form types it as a DOM event.
  const onSubmit = () => handleSubmit(confirmAndSubmit)();

  return (
    <View className="gap-4">
      {seatings.map((seating, index) => (
        <PlayerResultCard
          key={seating.playerId}
          index={index}
          seating={seating}
          control={control}
          winTaken={winnerIndex !== -1 && winnerIndex !== index}
          disabled={isBusy}
        />
      ))}

      <Controller
        control={control}
        name="photo"
        render={({ field: { value, onChange }, fieldState: { error } }) => (
          <PhotoPicker
            value={value}
            onChange={onChange}
            error={error?.message ?? formState.errors.photo?.mimeType?.message ?? formState.errors.photo?.fileSize?.message}
            disabled={isBusy}
          />
        )}
      />

      {tableError ? (
        <Text accessibilityRole="alert" className="rounded-xl bg-red-50 p-3 text-red-800">
          {tableError}
        </Text>
      ) : null}
      {submitMatch.isError ? (
        <Text accessibilityRole="alert" className="rounded-xl bg-red-50 p-3 text-red-800">
          {getMatchErrorMessage(submitMatch.error)}
        </Text>
      ) : null}

      <Button label="Kirim hasil + foto" onPress={onSubmit} loading={isBusy} />
    </View>
  );
}
