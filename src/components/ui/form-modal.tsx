import type { ReactNode } from 'react';
import { KeyboardAvoidingView, Modal, Pressable, ScrollView, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

type FormModalProps = {
  visible: boolean;
  title: string;
  onClose: () => void;
  children: ReactNode;
};

/** Full-screen modal for short forms; the caller renders the fields and buttons. */
export function FormModal({ visible, title, onClose, children }: FormModalProps) {
  return (
    <Modal visible={visible} animationType="slide" onRequestClose={onClose}>
      <SafeAreaView className="flex-1 bg-canvas">
        <View className="flex-row items-center justify-between border-b border-line bg-white px-4 py-3">
          <Text className="flex-1 text-lg font-extrabold text-maroon">{title}</Text>
          <Pressable onPress={onClose} accessibilityRole="button" hitSlop={12} className="p-1">
            <Text className="text-base font-bold text-maroon">Batal</Text>
          </Pressable>
        </View>
        <KeyboardAvoidingView behavior="padding" className="flex-1">
          <ScrollView contentContainerClassName="gap-4 p-4" keyboardShouldPersistTaps="handled">
            {children}
          </ScrollView>
        </KeyboardAvoidingView>
      </SafeAreaView>
    </Modal>
  );
}
