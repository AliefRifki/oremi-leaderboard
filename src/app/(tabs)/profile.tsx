import { Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

export default function ProfileScreen() {
  return (
    <SafeAreaView className="flex-1 bg-canvas" edges={['top']}>
      <View className="flex-1 items-center justify-center gap-2 p-6">
        <Text className="text-2xl font-extrabold text-maroon">Profil</Text>
        <Text className="text-center text-muted">Placeholder — dibuat setelah autentikasi (Phase 3).</Text>
      </View>
    </SafeAreaView>
  );
}
