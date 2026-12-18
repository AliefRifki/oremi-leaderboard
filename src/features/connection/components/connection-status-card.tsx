import { ActivityIndicator, Pressable, Text, View } from 'react-native';

import { Colors } from '@/constants/theme';
import { useConnectionStatus } from '@/features/connection/hooks/use-connection-status';

/** Development diagnostic (rendered only when __DEV__): shows whether the app can reach Supabase. */
export function ConnectionStatusCard() {
  const { data, error, isPending, isFetching, refetch } = useConnectionStatus();

  return (
    <View className="mx-4 mt-4 gap-2 rounded-2xl border border-line bg-white p-5">
      <Text className="text-base font-extrabold text-maroon">Koneksi Supabase</Text>

      {isPending ? (
        <View className="flex-row items-center gap-2">
          <ActivityIndicator color={Colors.maroon} />
          <Text className="text-muted">Memeriksa koneksi…</Text>
        </View>
      ) : error ? (
        <Text className="rounded-lg bg-red-50 p-3 text-red-800">{error.message}</Text>
      ) : (
        <View className="gap-1 rounded-lg bg-green-50 p-3">
          <Text className="font-bold text-green-800">Terhubung</Text>
          <Text className="text-green-800">Auth: OK · Database API: OK</Text>
          <Text className="text-xs text-green-800">
            Dicek {data.checkedAt.toLocaleTimeString('id-ID')}
          </Text>
        </View>
      )}

      <Pressable
        onPress={() => refetch()}
        disabled={isFetching}
        className="mt-1 items-center rounded-lg bg-maroon py-3 active:opacity-80 disabled:opacity-50">
        <Text className="font-bold text-white">{isFetching ? 'Memeriksa…' : 'Cek ulang'}</Text>
      </Pressable>
    </View>
  );
}
