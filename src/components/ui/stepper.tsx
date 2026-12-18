import { Pressable, Text, View } from 'react-native';

type StepperProps = {
  label: string;
  hint?: string;
  value: number;
  onChange: (value: number) => void;
  disabled?: boolean;
};

/** Counter for small non-negative numbers, with 44pt touch targets. */
export function Stepper({ label, hint, value, onChange, disabled = false }: StepperProps) {
  const buttonClass = 'h-11 w-11 items-center justify-center rounded-lg border border-line bg-white active:bg-line';

  return (
    <View className="flex-row items-center gap-3 rounded-xl border border-line bg-white p-3">
      <View className="flex-1">
        <Text className="text-sm font-bold text-ink">{label}</Text>
        {hint ? <Text className="text-xs text-muted">{hint}</Text> : null}
      </View>
      <Pressable
        onPress={() => onChange(value - 1)}
        disabled={disabled || value <= 0}
        accessibilityRole="button"
        accessibilityLabel={`Kurangi ${label}`}
        className={`${buttonClass} ${disabled || value <= 0 ? 'opacity-40' : ''}`}>
        <Text className="text-xl font-bold text-maroon">−</Text>
      </Pressable>
      <Text
        accessibilityLabel={`${label}: ${value}`}
        className="w-8 text-center text-lg font-extrabold text-maroon">
        {value}
      </Text>
      <Pressable
        onPress={() => onChange(value + 1)}
        disabled={disabled}
        accessibilityRole="button"
        accessibilityLabel={`Tambah ${label}`}
        className={`${buttonClass} ${disabled ? 'opacity-40' : ''}`}>
        <Text className="text-xl font-bold text-maroon">+</Text>
      </Pressable>
    </View>
  );
}
