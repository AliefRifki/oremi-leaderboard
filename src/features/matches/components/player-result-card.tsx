import { Controller, useWatch, type Control } from 'react-hook-form';
import { Text, View } from 'react-native';

import { SelectField, type SelectOption } from '@/components/ui/select-field';
import { Stepper } from '@/components/ui/stepper';
import { TextField } from '@/components/ui/text-field';
import type { TableSeating } from '@/features/matches/services/match-service';
import {
  basePoints,
  PENALTIES,
  penaltyPoints,
  SEATS,
  type MatchFormValues,
} from '@/features/matches/types/match-form';

type PlayerResultCardProps = {
  index: number;
  seating: TableSeating;
  control: Control<MatchFormValues>;
  /** Another player at this table already has WIN. */
  winTaken: boolean;
  disabled: boolean;
};

export function PlayerResultCard({ index, seating, control, winTaken, disabled }: PlayerResultCardProps) {
  const seat = SEATS[seating.seat];
  const result = useWatch({ control, name: `results.${index}` });
  const base = result.remainingCards === undefined ? null : basePoints(result.remainingCards);
  const penalty = penaltyPoints(result.penalties);

  const remainingOptions: SelectOption<number>[] = [
    { value: 0, label: 'WIN (kartu habis)', hint: '60 poin', disabled: winTaken },
    ...Array.from({ length: 13 }, (_, i) => ({
      value: i + 1,
      label: `${i + 1} kartu`,
      hint: `${basePoints(i + 1)} poin`,
    })),
  ];

  return (
    <View className="gap-4 rounded-2xl border border-line bg-white p-4">
      <View className="flex-row items-center gap-3 border-b border-line pb-3">
        <View className="h-11 w-11 items-center justify-center rounded-xl border border-line bg-canvas">
          <Text className={`text-2xl ${seat.red ? 'text-red-700' : 'text-ink'}`}>{seat.symbol}</Text>
        </View>
        <View className="flex-1">
          <Text className="text-xs font-bold text-muted">
            PESERTA {index + 1} · {seat.label}
          </Text>
          <Text className="text-lg font-extrabold text-ink">{seating.playerName}</Text>
          <Text className="text-sm text-muted">{seating.teamName}</Text>
        </View>
      </View>

      <Controller
        control={control}
        name={`results.${index}.remainingCards`}
        render={({ field: { value, onChange }, fieldState: { error } }) => (
          <SelectField
            label="Sisa kartu (diisi wasit)"
            placeholder="Pilih sisa kartu"
            value={value}
            onChange={onChange}
            options={remainingOptions}
            error={error?.message}
            disabled={disabled}
          />
        )}
      />

      <View className="gap-2">
        <Text className="text-sm font-bold text-ink">Penalty (bisa lebih dari satu)</Text>
        {PENALTIES.map((p) => (
          <Controller
            key={p.key}
            control={control}
            name={`results.${index}.penalties.${p.key}`}
            render={({ field: { value, onChange } }) => (
              <Stepper
                label={p.label}
                hint={`-${p.points} / kejadian`}
                value={value}
                onChange={onChange}
                disabled={disabled}
              />
            )}
          />
        ))}
      </View>

      <View className="flex-row gap-2">
        <Points label="Poin dasar" value={base === null ? '—' : String(base)} />
        <Points label="Penalty" value={penalty === 0 ? '0' : `-${penalty}`} />
        <Points label="Total akhir" value={base === null ? '—' : String(base - penalty)} strong />
      </View>

      <Controller
        control={control}
        name={`results.${index}.note`}
        render={({ field: { value, onChange, onBlur }, fieldState: { error } }) => (
          <TextField
            label="Keterangan pelanggaran"
            placeholder="Tuliskan keterangan pelanggaran"
            value={value}
            onChangeText={onChange}
            onBlur={onBlur}
            error={error?.message}
            editable={!disabled}
            multiline
          />
        )}
      />
    </View>
  );
}

function Points({ label, value, strong = false }: { label: string; value: string; strong?: boolean }) {
  return (
    <View className={`flex-1 items-center rounded-xl p-2 ${strong ? 'bg-maroon' : 'bg-red-50'}`}>
      <Text className={`text-xs font-bold ${strong ? 'text-white/90' : 'text-muted'}`}>{label}</Text>
      <Text className={`text-xl font-extrabold ${strong ? 'text-white' : 'text-maroon'}`}>{value}</Text>
    </View>
  );
}
