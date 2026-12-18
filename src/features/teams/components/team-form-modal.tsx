import { zodResolver } from '@hookform/resolvers/zod';
import { Controller, useForm } from 'react-hook-form';
import { Alert, Text } from 'react-native';

import { Button } from '@/components/ui/button';
import { FormModal } from '@/components/ui/form-modal';
import { TextField } from '@/components/ui/text-field';
import { useDeleteTeam, useSaveTeam } from '@/features/teams/hooks/use-teams';
import { TEAM_ERROR_MESSAGES, type Team } from '@/features/teams/services/team-service';
import { teamFormSchema, type TeamFormValues } from '@/features/teams/types/team-form';
import { getDatabaseErrorMessage } from '@/utils/database-error';

type Props = {
  tournamentId: string;
  /** undefined = create. Mount only while open. */
  team?: Team;
  onClose: () => void;
};

export function TeamFormModal({ tournamentId, team, onClose }: Props) {
  const save = useSaveTeam(tournamentId);
  const remove = useDeleteTeam(tournamentId);
  const { control, handleSubmit } = useForm<TeamFormValues>({
    resolver: zodResolver(teamFormSchema),
    defaultValues: { name: team?.name ?? '' },
  });
  const error = save.error ?? remove.error;

  const onSubmit = () => handleSubmit((values) => save.mutate({ id: team?.id, values }, { onSuccess: onClose }))();

  const confirmDelete = () => {
    if (!team) return;
    Alert.alert('Hapus tim?', `Hapus "${team.name}"? Hanya bisa jika tim ini belum punya peserta.`, [
      { text: 'Batal', style: 'cancel' },
      { text: 'Hapus', style: 'destructive', onPress: () => remove.mutate(team.id, { onSuccess: onClose }) },
    ]);
  };

  return (
    <FormModal visible title={team ? 'Edit tim / provinsi' : 'Tim / provinsi baru'} onClose={onClose}>
      <Controller
        control={control}
        name="name"
        render={({ field: { value, onChange, onBlur }, fieldState }) => (
          <TextField
            label="Nama tim / provinsi"
            placeholder="DKI JAKARTA"
            value={value}
            onChangeText={onChange}
            onBlur={onBlur}
            error={fieldState.error?.message}
            autoCapitalize="characters"
            returnKeyType="done"
            onSubmitEditing={onSubmit}
          />
        )}
      />
      {error ? (
        <Text accessibilityRole="alert" className="rounded-xl bg-red-50 p-3 text-red-800">
          {getDatabaseErrorMessage(error, TEAM_ERROR_MESSAGES)}
        </Text>
      ) : null}
      <Button label="Simpan" onPress={onSubmit} loading={save.isPending} disabled={remove.isPending} />
      {team ? (
        <Button label="Hapus tim" variant="outline" onPress={confirmDelete} loading={remove.isPending} />
      ) : null}
    </FormModal>
  );
}
