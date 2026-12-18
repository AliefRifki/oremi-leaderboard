import { zodResolver } from '@hookform/resolvers/zod';
import { Controller, useForm } from 'react-hook-form';
import { Text } from 'react-native';

import { Button } from '@/components/ui/button';
import { FormModal } from '@/components/ui/form-modal';
import { SelectField } from '@/components/ui/select-field';
import { TextField } from '@/components/ui/text-field';
import { useSaveTournament } from '@/features/tournaments/hooks/use-tournament-admin';
import type { Tournament } from '@/features/tournaments/services/tournament-service';
import { tournamentFormSchema, type TournamentFormValues } from '@/features/tournaments/types/tournament-form';
import { getDatabaseErrorMessage } from '@/utils/database-error';

type Props = {
  /** undefined = create a new tournament. Mount only while open. */
  tournament?: Tournament;
  onClose: () => void;
};

export function TournamentFormModal({ tournament, onClose }: Props) {
  const save = useSaveTournament();
  const { control, handleSubmit } = useForm<TournamentFormValues>({
    resolver: zodResolver(tournamentFormSchema),
    defaultValues: { name: tournament?.name ?? '', round_count: tournament?.round_count ?? 6 },
  });

  const onSubmit = () =>
    handleSubmit((values) => save.mutate({ id: tournament?.id, values }, { onSuccess: onClose }))();

  return (
    <FormModal visible title={tournament ? 'Edit turnamen' : 'Turnamen baru'} onClose={onClose}>
      <Controller
        control={control}
        name="name"
        render={({ field: { value, onChange, onBlur }, fieldState: { error } }) => (
          <TextField
            label="Nama turnamen"
            placeholder="KEJURNAS OREMI 2026"
            value={value}
            onChangeText={onChange}
            onBlur={onBlur}
            error={error?.message}
          />
        )}
      />
      <Controller
        control={control}
        name="round_count"
        render={({ field: { value, onChange } }) => (
          <SelectField
            label="Jumlah ronde"
            value={value}
            onChange={onChange}
            options={Array.from({ length: 20 }, (_, i) => ({ value: i + 1, label: `${i + 1} ronde` }))}
          />
        )}
      />
      {save.isError ? (
        <Text accessibilityRole="alert" className="rounded-xl bg-red-50 p-3 text-red-800">
          {getDatabaseErrorMessage(save.error)}
        </Text>
      ) : null}
      <Button label="Simpan" onPress={onSubmit} loading={save.isPending} />
    </FormModal>
  );
}
