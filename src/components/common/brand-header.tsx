import { Text, View } from 'react-native';

export function BrandHeader({ subtitle }: { subtitle: string }) {
  return (
    <View className="items-center rounded-2xl bg-maroon px-5 py-5">
      <Text className="text-2xl font-extrabold tracking-widest text-white">OREMI</Text>
      <Text className="mt-1 text-xs font-bold tracking-wider text-white/90">{subtitle}</Text>
      <View className="mt-3 h-1 w-12 rounded-full bg-gold" />
    </View>
  );
}
