import { Link } from 'expo-router';
import { Text, View } from 'react-native';

export default function LoginScreen() {
  return (
    <View className="flex-1 items-center justify-center gap-3 bg-canvas p-6">
      <Text className="text-2xl font-extrabold text-maroon">Login</Text>
      <Text className="text-center text-muted">Placeholder — form login dibuat di Phase 3.</Text>
      <Link href="/register" className="font-bold text-maroon underline">
        Ke halaman Register
      </Link>
    </View>
  );
}
