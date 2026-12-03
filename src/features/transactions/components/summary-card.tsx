import { StyleSheet, Text, View } from 'react-native';
import { MoneyText } from '@/features/settings';
import { colors, radius, shadowCard, spacing, typography } from '@/shared/theme';
import type { MonthSummary } from '../types';

function scoreLabel(score: number | null): string {
  if (score === null) return 'Sem dados no mês';
  if (score >= 75) return 'Excelente';
  if (score >= 50) return 'Equilibrada';
  if (score >= 25) return 'Atenção';
  return 'Crítica';
}

/** SummaryHero do design system: bloco primário com o saldo em destaque. */
export function SummaryCard({ summary }: { summary: MonthSummary }) {
  return (
    <View style={styles.hero}>
      <Text style={styles.caption}>Saldo atual</Text>
      <MoneyText cents={summary.balanceCents} style={styles.balance} />
      <Text style={styles.caption}>
        Previsto para o fim do mês:{' '}
        <MoneyText cents={summary.forecastCents} style={styles.forecastValue} />
      </Text>
      <View style={styles.row}>
        <View style={styles.cell}>
          <Text style={styles.caption}>Receitas</Text>
          <MoneyText cents={summary.incomeCents} style={styles.value} />
        </View>
        <View style={styles.cell}>
          <Text style={styles.caption}>Despesas</Text>
          <MoneyText cents={summary.expenseCents} style={styles.value} />
        </View>
      </View>
      <Text style={styles.caption}>
        Saúde financeira:{' '}
        <Text style={styles.score}>
          {summary.healthScore === null ? '—' : `${summary.healthScore}/100`} ·{' '}
          {scoreLabel(summary.healthScore)}
        </Text>
      </Text>
    </View>
  );
}

const SECONDARY = 'rgba(255,255,255,0.82)';

const styles = StyleSheet.create({
  hero: {
    backgroundColor: colors.primary,
    borderRadius: radius.lg,
    padding: spacing.lg,
    gap: spacing.sm,
    ...shadowCard,
  },
  caption: { ...typography.caption, color: SECONDARY },
  balance: { ...typography.display, color: colors.onPrimary },
  forecastValue: { color: colors.onPrimary, fontWeight: '600' },
  row: { flexDirection: 'row', gap: spacing.md, marginTop: spacing.xs },
  cell: { flex: 1, gap: 2 },
  value: { ...typography.title, color: colors.onPrimary },
  score: { color: colors.onPrimary, fontWeight: '600' },
});
