import { Ionicons } from '@expo/vector-icons';
import { Pressable } from 'react-native';
import { colors } from '@/shared/theme';
import { useSettingsStore } from '../store/settings-store';

/** Botão de olho para ocultar/mostrar valores (cabeçalho das telas). */
export function PrivacyButton({ color = colors.ink }: { color?: string }) {
  const privacyMode = useSettingsStore((s) => s.privacyMode);
  const setPrivacyMode = useSettingsStore((s) => s.setPrivacyMode);
  return (
    <Pressable
      accessibilityLabel={privacyMode ? 'Mostrar valores' : 'Ocultar valores'}
      onPress={() => setPrivacyMode(!privacyMode)}
      style={{ width: 44, height: 44, alignItems: 'center', justifyContent: 'center' }}
    >
      <Ionicons name={privacyMode ? 'eye-off-outline' : 'eye-outline'} size={22} color={color} />
    </Pressable>
  );
}
