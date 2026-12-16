import { Link } from 'expo-router';
import { Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

export default function HomeScreen() {
  return (
    <SafeAreaView className="flex-1 bg-canvas" edges={['top']}>
      <View className="m-4 items-center rounded-2xl bg-maroon px-5 py-6">
        <Text className="text-3xl font-extrabold tracking-widest text-white">OREMI</Text>
        <Text className="mt-1 text-xs font-bold tracking-wider text-white/90">
          SISTEM INPUT SKOR KOMPETISI
        </Text>
        <View className="mt-3 h-1 w-12 rounded-full bg-gold" />
      </View>

      <View className="mx-4 gap-2 rounded-2xl border border-line bg-white p-5">
        <Text className="text-base font-extrabold text-maroon">Phase 1 berhasil</Text>
        <Text className="text-ink">
          Expo Router, NativeWind, dan tab navigasi sudah berjalan. Fitur dibuat di fase berikutnya.
        </Text>
        <Link href="/login" className="mt-2 font-bold text-maroon underline">
          Buka halaman Login
        </Link>
      </View>
    </SafeAreaView>
  );
}
