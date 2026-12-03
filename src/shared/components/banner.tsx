import { StyleSheet, Text, View } from 'react-native';
import { colors, radius, spacing, typography } from '@/shared/theme';

type Tone = 'info' | 'warning' | 'danger';

const TONES: Record<Tone, { bg: string; fg: string }> = {
  info: { bg: colors.primarySoft, fg: colors.onPrimarySoft },
  warning: { bg: colors.warningSoft, fg: colors.warning },
  danger: { bg: colors.expenseSoft, fg: colors.expense },
};

export function Banner({ tone = 'info', message }: { tone?: Tone; message: string }) {
  const { bg, fg } = TONES[tone];
  return (
    <View accessibilityRole="alert" style={[styles.box, { backgroundColor: bg }]}>
      <Text style={[styles.text, { color: fg }]}>{message}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  box: { borderRadius: radius.md, padding: spacing.compact },
  text: { ...typography.body, fontWeight: '600' },
});
