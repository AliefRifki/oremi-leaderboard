import { useState } from 'react';
import { ActivityIndicator, Text, View } from 'react-native';

import { SelectField } from '@/components/ui/select-field';
import { Colors } from '@/constants/theme';
import { MatchForm } from '@/features/matches/components/match-form';
import { useRoundTables } from '@/features/matches/hooks/use-round-tables';
import { useTableDetail } from '@/features/matches/hooks/use-table-detail';
import { tableLabel } from '@/features/matches/types/match-form';
import type { Tournament } from '@/features/tournaments/services/tournament-service';

/** Round + table selection, then either the result form or the "already submitted" notice. */
export function MatchInput({ tournament }: { tournament: Tournament }) {
  const [round, setRound] = useState(1);
  const [table, setTable] = useState<number>();
  const tables = useRoundTables(tournament.id, round);
  const detail = useTableDetail(tournament.id, round, table);

  const changeRound = (next: number) => {
    setRound(next);
    setTable(undefined); // table numbers belong to a round's draw
  };

  return (
    <View className="gap-4">
      <View className="gap-4 rounded-2xl border border-line bg-white p-4">
        <Text className="text-base font-extrabold text-maroon">Pilih pertandingan</Text>
        <SelectField
          label="Ronde pertandingan"
          value={round}
          onChange={changeRound}
          options={Array.from({ length: tournament.round_count }, (_, i) => ({
            value: i + 1,
            label: `Ronde ${i + 1}`,
          }))}
        />
        {tables.isPending ? (
          <ActivityIndicator color={Colors.maroon} />
        ) : tables.error ? (
          <Notice tone="error" text="Gagal memuat daftar meja. Tarik untuk memuat ulang." />
        ) : tables.data.length === 0 ? (
          <Notice text={`Belum ada undian meja untuk Ronde ${round}. Hubungi admin.`} />
        ) : (
          <SelectField
            label="Nomor meja"
            placeholder="Pilih meja"
            value={table}
            onChange={setTable}
            options={tables.data.map((t) => ({
              value: t.tableNo,
              label: tableLabel(t.tableNo),
              hint: t.submitted ? 'Sudah dikirim' : undefined,
            }))}
          />
        )}
      </View>

      {table === undefined ? null : detail.isPending ? (
        <ActivityIndicator color={Colors.maroon} />
      ) : detail.error ? (
        <Notice tone="error" text="Gagal memuat peserta meja ini. Tarik untuk memuat ulang." />
      ) : detail.data.submittedAt ? (
        <Notice
          tone="success"
          text={`Hasil ${tableLabel(table)}, Ronde ${round} sudah dikirim pada ${new Date(
            detail.data.submittedAt,
          ).toLocaleString('id-ID')} dan terkunci.`}
        />
      ) : detail.data.seatings.length !== 4 ? (
        <Notice tone="error" text="Data meja ini tidak lengkap (harus 4 peserta). Hubungi admin." />
      ) : (
        <View className="gap-4">
          <View className="flex-row items-center gap-2">
            <Text className="text-lg font-extrabold text-maroon">Hasil pertandingan</Text>
            <Text className="rounded-full border border-maroon/30 bg-red-50 px-3 py-1 text-xs font-bold text-maroon">
              {tableLabel(table).toUpperCase()} | RONDE {round}
            </Text>
          </View>
          <Text className="text-xs text-muted">
            Urutan: ♦ Diamond → ♠ Spade → ♥ Heart → ♣ Club. Jumlah kartu selalu 13. Isi sisa kartu 1–13 atau
            pilih WIN.
          </Text>
          <MatchForm
            key={`${tournament.id}-${round}-${table}`}
            tournamentId={tournament.id}
            round={round}
            table={table}
            seatings={detail.data.seatings}
          />
        </View>
      )}
    </View>
  );
}

function Notice({ text, tone = 'info' }: { text: string; tone?: 'info' | 'error' | 'success' }) {
  const toneClass = {
    info: 'bg-line/60 text-ink',
    error: 'bg-red-50 text-red-800',
    success: 'bg-green-50 text-green-800',
  }[tone];
  return <Text className={`rounded-xl p-3 ${toneClass}`}>{text}</Text>;
}
