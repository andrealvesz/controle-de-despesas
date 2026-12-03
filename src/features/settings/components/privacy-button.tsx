import { Ionicons } from '@expo/vector-icons';
import { Pressable } from 'react-native';
import { colors } from '@/shared/theme';
import { useSettingsStore } from '../store/settings-store';

/** Botão de olho para ocultar/mostrar valores (cabeçalho das telas). */
export function PrivacyButton() {
  const privacyMode = useSettingsStore((s) => s.privacyMode);
  const setPrivacyMode = useSettingsStore((s) => s.setPrivacyMode);
  return (
    <Pressable
      accessibilityLabel={privacyMode ? 'Mostrar valores' : 'Ocultar valores'}
      onPress={() => setPrivacyMode(!privacyMode)}
      hitSlop={12}
      style={{ paddingHorizontal: 16 }}
    >
      <Ionicons
        name={privacyMode ? 'eye-off-outline' : 'eye-outline'}
        size={22}
        color={colors.ink}
      />
    </Pressable>
  );
}
