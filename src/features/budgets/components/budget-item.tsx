import { Pressable, StyleSheet, Text, View } from 'react-native';
import { MoneyText } from '@/features/settings';
import { Card, ProgressBar } from '@/shared/components';
import { colors, fonts, spacing, touchTarget, typography } from '@/shared/theme';
import type { BudgetProgress } from '../types';

type Props = {
  progress: BudgetProgress;
  label: string;
  onRemove: () => void;
};

export function BudgetItem({ progress, label, onRemove }: Props) {
  const exceeded = progress.remainingCents < 0;
  return (
    <Card style={styles.card}>
      <View style={styles.header}>
        <Text style={styles.label}>{label}</Text>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={`Remover orçamento ${label}`}
          onPress={onRemove}
          style={styles.action}
        >
          <Text style={styles.remove}>Remover</Text>
        </Pressable>
      </View>
      <ProgressBar ratio={progress.ratio} />
      <Text style={styles.muted}>
        Gasto: <MoneyText cents={progress.spentCents} style={styles.strong} /> de{' '}
        <MoneyText cents={progress.budget.limitCents} style={styles.strong} />
      </Text>
      <Text style={[styles.muted, exceeded && styles.exceeded]}>
        {exceeded ? 'Estourou em ' : 'Ainda pode gastar '}
        <MoneyText cents={Math.abs(progress.remainingCents)} style={styles.strong} />
      </Text>
    </Card>
  );
}

const styles = StyleSheet.create({
  card: { gap: spacing.sm },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: spacing.sm,
  },
  action: {
    minHeight: touchTarget,
    minWidth: touchTarget,
    alignItems: 'flex-end',
    justifyContent: 'center',
  },
  label: { ...typography.heading, color: colors.ink, flexShrink: 1 },
  remove: { ...typography.caption, color: colors.expense },
  muted: { ...typography.body, color: colors.inkMuted },
  exceeded: { color: colors.expense },
  strong: { color: colors.ink, fontFamily: fonts.semibold },
});
