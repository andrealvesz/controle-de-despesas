import { StyleSheet, Text, View } from 'react-native';
import { colors, spacing, typography } from '@/shared/theme';

export function EmptyState({ title, hint }: { title: string; hint?: string }) {
  return (
    <View style={styles.box}>
      <Text style={styles.title}>{title}</Text>
      {hint ? <Text style={styles.hint}>{hint}</Text> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  box: { alignItems: 'center', padding: spacing.xl, gap: spacing.xs },
  title: { ...typography.bodyStrong, color: colors.ink, textAlign: 'center' },
  hint: { ...typography.caption, color: colors.inkMuted, textAlign: 'center' },
});
