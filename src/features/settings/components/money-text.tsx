import { Text, type StyleProp, type TextStyle } from 'react-native';
import { tabularNums } from '@/shared/theme';
import { formatCents } from '@/shared/utils/money';
import { useSettingsStore } from '../store/settings-store';

type Props = { cents: number; style?: StyleProp<TextStyle> };

/** Mostra um valor em reais, ocultando-o quando o modo privado está ativo. */
export function MoneyText({ cents, style }: Props) {
  const privacyMode = useSettingsStore((s) => s.privacyMode);
  return <Text style={[tabularNums, style]}>{privacyMode ? 'R$ ••••' : formatCents(cents)}</Text>;
}
