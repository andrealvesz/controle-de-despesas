import { Text, type TextProps } from 'react-native';
import { tabularNums } from '@/shared/theme';
import { formatCents } from '@/shared/utils/money';
import { useSettingsStore } from '../store/settings-store';

type Props = TextProps & { cents: number };

/** Mostra um valor em reais, ocultando-o quando o modo privado está ativo. */
export function MoneyText({ cents, style, ...rest }: Props) {
  const privacyMode = useSettingsStore((s) => s.privacyMode);
  return (
    <Text {...rest} style={[tabularNums, style]}>
      {privacyMode ? 'R$ ••••' : formatCents(cents)}
    </Text>
  );
}
