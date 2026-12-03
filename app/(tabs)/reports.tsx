import { useState } from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { MoneyText } from '@/features/settings';
import {
  CategoryBars,
  MonthSelector,
  useCategoryReport,
  useMonthStore,
  useMonthlyEvolution,
} from '@/features/transactions';
import { Card, Chip, ChipRow, EmptyState } from '@/shared/components';
import { colors, radius, spacing, typography } from '@/shared/theme';
import { shortMonthLabel } from '@/shared/utils/date';

export default function ReportsScreen() {
  const monthKey = useMonthStore((s) => s.monthKey);
  const [type, setType] = useState<'expense' | 'income'>('expense');
  const report = useCategoryReport(monthKey, type);
  const evolution = useMonthlyEvolution(monthKey, 6);
  const maxValue = Math.max(1, ...evolution.flatMap((m) => [m.incomeCents, m.expenseCents]));

  return (
    <ScrollView contentContainerStyle={styles.content}>
      <MonthSelector />

      <Card style={styles.card}>
        <Text style={styles.title}>Por categoria</Text>
        <ChipRow>
          <Chip label="Despesas" selected={type === 'expense'} onPress={() => setType('expense')} />
          <Chip label="Receitas" selected={type === 'income'} onPress={() => setType('income')} />
        </ChipRow>
        {report.length === 0 ? (
          <EmptyState title="Sem dados neste mês" />
        ) : (
          <CategoryBars
            color={type === 'expense' ? colors.expense : colors.income}
            items={report.map((r) => ({ ...r, key: r.categoryId ?? 'none' }))}
          />
        )}
      </Card>

      <Card style={styles.card}>
        <Text style={styles.title}>Últimos 6 meses</Text>
        <View style={styles.chart}>
          {evolution.map((m) => (
            <View key={m.monthKey} style={styles.column}>
              <View style={styles.bars}>
                <View
                  style={[
                    styles.bar,
                    {
                      height: `${(m.incomeCents / maxValue) * 100}%`,
                      backgroundColor: colors.income,
                    },
                  ]}
                />
                <View
                  style={[
                    styles.bar,
                    {
                      height: `${(m.expenseCents / maxValue) * 100}%`,
                      backgroundColor: colors.expense,
                    },
                  ]}
                />
              </View>
              <Text style={styles.axis}>{shortMonthLabel(m.monthKey)}</Text>
            </View>
          ))}
        </View>
        <View style={styles.legend}>
          <Text style={[styles.legendItem, { color: colors.income }]}>■ Receitas</Text>
          <Text style={[styles.legendItem, { color: colors.expense }]}>■ Despesas</Text>
        </View>
        {evolution.slice(-1).map((m) => (
          <Text key={m.monthKey} style={styles.axis}>
            Resultado do mês:{' '}
            <MoneyText cents={m.incomeCents - m.expenseCents} style={styles.result} />
          </Text>
        ))}
      </Card>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  content: { padding: spacing.md, gap: spacing.md },
  card: { gap: spacing.md },
  title: { color: colors.ink, ...typography.heading },
  chart: { flexDirection: 'row', height: 140, alignItems: 'flex-end', gap: spacing.sm },
  column: {
    flex: 1,
    height: '100%',
    justifyContent: 'flex-end',
    alignItems: 'center',
    gap: spacing.xs,
  },
  bars: {
    flex: 1,
    width: '100%',
    flexDirection: 'row',
    alignItems: 'flex-end',
    justifyContent: 'center',
    gap: 3,
  },
  bar: {
    width: '38%',
    borderTopLeftRadius: radius.sm / 2,
    borderTopRightRadius: radius.sm / 2,
    minHeight: 2,
  },
  axis: { color: colors.inkMuted, ...typography.caption },
  legend: { flexDirection: 'row', gap: spacing.md },
  legendItem: { ...typography.label },
  result: { color: colors.ink, fontWeight: '700' },
});
