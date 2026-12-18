import { Image } from 'expo-image';
import * as ImagePicker from 'expo-image-picker';
import { Alert, Pressable, Text, View } from 'react-native';

import { PHOTO_TYPES, type MatchPhoto } from '@/features/matches/types/match-form';

type PhotoPickerProps = {
  value: MatchPhoto | undefined;
  onChange: (photo: MatchPhoto | undefined) => void;
  error?: string;
  disabled?: boolean;
};

// quality < 1 re-encodes the photo, which keeps phone camera shots well under the 5 MB limit.
const PICKER_OPTIONS: ImagePicker.ImagePickerOptions = { mediaTypes: ['images'], quality: 0.6 };

function toPhoto(asset: ImagePicker.ImagePickerAsset): MatchPhoto {
  const extension = asset.uri.split('.').pop()?.toLowerCase();
  const guessed = extension === 'png' ? 'image/png' : extension === 'webp' ? 'image/webp' : 'image/jpeg';
  const mimeType = PHOTO_TYPES.find((type) => type === asset.mimeType) ?? guessed;
  return { uri: asset.uri, mimeType, fileSize: asset.fileSize };
}

export function PhotoPicker({ value, onChange, error, disabled = false }: PhotoPickerProps) {
  // shortcut: if Android kills the activity while the camera is open, the form state is lost
  // (ImagePicker.getPendingResultAsync only recovers the photo); persist a draft if referees hit this.
  const takePhoto = async () => {
    const permission = await ImagePicker.requestCameraPermissionsAsync();
    if (!permission.granted) {
      Alert.alert('Izin kamera ditolak', 'Aktifkan izin kamera untuk OREMI Skor di Pengaturan, atau pilih dari galeri.');
      return;
    }
    const result = await ImagePicker.launchCameraAsync(PICKER_OPTIONS);
    if (!result.canceled) onChange(toPhoto(result.assets[0]));
  };

  const pickFromGallery = async () => {
    const result = await ImagePicker.launchImageLibraryAsync(PICKER_OPTIONS);
    if (!result.canceled) onChange(toPhoto(result.assets[0]));
  };

  const buttonClass = `min-h-[48px] flex-1 items-center justify-center rounded-xl border border-maroon bg-white active:opacity-80 ${
    disabled ? 'opacity-50' : ''
  }`;

  return (
    <View className={`gap-3 rounded-2xl border border-dashed bg-red-50/40 p-4 ${error ? 'border-red-600' : 'border-maroon/40'}`}>
      <View>
        <Text className="text-base font-extrabold text-maroon">Foto bukti pertandingan (wajib)</Text>
        <Text className="text-xs text-muted">Foto lembar skor. JPG, PNG, atau WEBP, maksimal 5 MB.</Text>
      </View>

      {value ? (
        <Image
          source={{ uri: value.uri }}
          contentFit="cover"
          accessibilityLabel="Foto bukti yang dipilih"
          style={{ width: '100%', aspectRatio: 4 / 3, borderRadius: 12 }}
        />
      ) : null}

      <View className="flex-row gap-3">
        <Pressable onPress={takePhoto} disabled={disabled} accessibilityRole="button" className={buttonClass}>
          <Text className="font-bold text-maroon">{value ? 'Foto ulang' : 'Ambil foto'}</Text>
        </Pressable>
        <Pressable onPress={pickFromGallery} disabled={disabled} accessibilityRole="button" className={buttonClass}>
          <Text className="font-bold text-maroon">Dari galeri</Text>
        </Pressable>
      </View>

      {value ? (
        <Pressable
          onPress={() => onChange(undefined)}
          disabled={disabled}
          accessibilityRole="button"
          className="items-center py-1">
          <Text className="text-sm font-bold text-muted">Hapus pilihan foto</Text>
        </Pressable>
      ) : null}

      {error ? <Text className="text-sm text-red-700">{error}</Text> : null}
    </View>
  );
}
