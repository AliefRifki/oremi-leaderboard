import { zodResolver } from '@hookform/resolvers/zod';
import { useState } from 'react';
import { Controller, useForm } from 'react-hook-form';
import { Alert, Text } from 'react-native';

import { Button } from '@/components/ui/button';
import { FormModal } from '@/components/ui/form-modal';
import { SelectField } from '@/components/ui/select-field';
import { TextField } from '@/components/ui/text-field';
import { useDeletePlayer, useSavePlayer } from '@/features/players/hooks/use-players';
import { PLAYER_ERROR_MESSAGES, type Player } from '@/features/players/services/player-service';
import { playerFormSchema, type PlayerFormValues } from '@/features/players/types/player-form';
import type { Team } from '@/features/teams/services/team-service';
import { getDatabaseErrorMessage } from '@/utils/database-error';

type Props = {
  tournamentId: string;
  teams: Team[];
  /** undefined = create. Mount only while open. */
  player?: Player;
  onClose: () => void;
};

export function PlayerFormModal({ tournamentId, teams, player, onClose }: Props) {
  const save = useSavePlayer(tournamentId);
  const remove = useDeletePlayer(tournamentId);
  const { control, handleSubmit, reset } = useForm<PlayerFormValues>({
    resolver: zodResolver(playerFormSchema),
    defaultValues: { name: player?.name ?? '', team_id: player?.team_id },
  });
  const error = save.error ?? remove.error;
  const [lastSaved, setLastSaved] = useState<string>();

  // "Simpan & tambah lagi" keeps the modal open with the same team for fast data entry.
  const submit = (addAnother: boolean) =>
    handleSubmit((values) =>
      save.mutate(
        { id: player?.id, values },
        {
          onSuccess: () => {
            setLastSaved(values.name);
            if (addAnother) reset({ name: '', team_id: values.team_id });
            else onClose();
          },
        },
      ),
    )();

  const confirmDelete = () => {
    if (!player) return;
    Alert.alert('Hapus peserta?', `Hapus "${player.name}"? Hanya bisa jika peserta belum masuk undian.`, [
      { text: 'Batal', style: 'cancel' },
      { text: 'Hapus', style: 'destructive', onPress: () => remove.mutate(player.id, { onSuccess: onClose }) },
    ]);
  };

  return (
    <FormModal visible title={player ? 'Edit peserta' : 'Peserta baru'} onClose={onClose}>
      <Controller
        control={control}
        name="team_id"
        render={({ field: { value, onChange }, fieldState }) => (
          <SelectField
            label="Tim / provinsi"
            placeholder="Pilih tim / provinsi"
            value={value}
            onChange={onChange}
            options={teams.map((t) => ({ value: t.id, label: t.name }))}
            error={fieldState.error?.message}
          />
        )}
      />
      <Controller
        control={control}
        name="name"
        render={({ field: { value, onChange, onBlur }, fieldState }) => (
          <TextField
            label="Nama peserta"
            placeholder="Nama lengkap"
            value={value}
            onChangeText={onChange}
            onBlur={onBlur}
            error={fieldState.error?.message}
            autoCapitalize="words"
            returnKeyType="done"
            onSubmitEditing={() => submit(!player)}
          />
        )}
      />
      {lastSaved && !error ? (
        <Text accessibilityRole="alert" className="rounded-xl bg-green-50 p-3 text-green-800">
          Tersimpan: {lastSaved}. Isi peserta berikutnya.
        </Text>
      ) : null}
      {error ? (
        <Text accessibilityRole="alert" className="rounded-xl bg-red-50 p-3 text-red-800">
          {getDatabaseErrorMessage(error, PLAYER_ERROR_MESSAGES)}
        </Text>
      ) : null}
      {player ? (
        <>
          <Button label="Simpan" onPress={() => submit(false)} loading={save.isPending} disabled={remove.isPending} />
          <Button label="Hapus peserta" variant="outline" onPress={confirmDelete} loading={remove.isPending} />
        </>
      ) : (
        <>
          <Button label="Simpan & tambah lagi" onPress={() => submit(true)} loading={save.isPending} />
          <Button label="Simpan & tutup" variant="outline" onPress={() => submit(false)} disabled={save.isPending} />
        </>
      )}
    </FormModal>
  );
}
