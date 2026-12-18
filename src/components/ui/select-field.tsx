import { useState } from 'react';
import { FlatList, Modal, Pressable, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

export type SelectOption<T> = {
  value: T;
  label: string;
  hint?: string;
  disabled?: boolean;
};

type SelectFieldProps<T> = {
  label: string;
  options: SelectOption<T>[];
  value: T | undefined;
  onChange: (value: T) => void;
  placeholder?: string;
  error?: string;
  disabled?: boolean;
};

/** Dropdown for touch screens: opens a full-height list in a modal. */
export function SelectField<T extends string | number>({
  label,
  options,
  value,
  onChange,
  placeholder = 'Pilih',
  error,
  disabled = false,
}: SelectFieldProps<T>) {
  const [open, setOpen] = useState(false);
  const selected = options.find((option) => option.value === value);

  return (
    <View className="gap-1.5">
      <Text className="text-sm font-bold text-ink">{label}</Text>
      <Pressable
        onPress={() => setOpen(true)}
        disabled={disabled}
        accessibilityRole="button"
        accessibilityLabel={`${label}: ${selected?.label ?? placeholder}`}
        accessibilityState={{ disabled }}
        className={`min-h-[50px] flex-row items-center justify-between rounded-xl border bg-white px-4 ${
          error ? 'border-red-600' : 'border-line'
        } ${disabled ? 'opacity-50' : ''}`}>
        <Text className={`text-base ${selected ? 'text-ink' : 'text-muted'}`}>
          {selected?.label ?? placeholder}
        </Text>
        <Text className="text-muted">▾</Text>
      </Pressable>
      {error ? <Text className="text-sm text-red-700">{error}</Text> : null}

      <Modal visible={open} animationType="slide" onRequestClose={() => setOpen(false)}>
        <SafeAreaView className="flex-1 bg-canvas">
          <View className="flex-row items-center justify-between border-b border-line bg-white px-4 py-3">
            <Text className="text-lg font-extrabold text-maroon">{label}</Text>
            <Pressable onPress={() => setOpen(false)} accessibilityRole="button" hitSlop={12} className="p-1">
              <Text className="text-base font-bold text-maroon">Tutup</Text>
            </Pressable>
          </View>
          <FlatList
            data={options}
            keyExtractor={(option) => String(option.value)}
            ItemSeparatorComponent={() => <View className="h-px bg-line" />}
            renderItem={({ item }) => {
              const isSelected = item.value === value;
              return (
                <Pressable
                  onPress={() => {
                    onChange(item.value);
                    setOpen(false);
                  }}
                  disabled={item.disabled}
                  accessibilityRole="button"
                  accessibilityState={{ selected: isSelected, disabled: item.disabled }}
                  className={`min-h-[56px] flex-row items-center justify-between px-4 active:bg-line ${
                    isSelected ? 'bg-red-50' : 'bg-white'
                  } ${item.disabled ? 'opacity-40' : ''}`}>
                  <Text className={`text-base ${isSelected ? 'font-bold text-maroon' : 'text-ink'}`}>
                    {item.label}
                  </Text>
                  {item.hint ? <Text className="text-sm text-muted">{item.hint}</Text> : null}
                </Pressable>
              );
            }}
          />
        </SafeAreaView>
      </Modal>
    </View>
  );
}
