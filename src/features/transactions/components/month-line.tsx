import { StyleSheet, Text, View } from 'react-native';
import { colors, spacing, typography } from '@/shared/theme';
import { monthName } from '@/shared/utils/date';
import { formatCents } from '@/shared/utils/money';
import type { DailyBalance } from '../utils/daily-balance';

const HEIGHT = 96;
const BAR_COLOR = { past: colors.primary, today: colors.ink, future: colors.forecast };

type Props = {
  days: DailyBalance[];
  /** Modo privado: barras iguais, marcando só hoje. */
  hidden?: boolean;
};

/** Linha do mês: uma barra por dia; saldo negativo desce abaixo da base, em vermelho. */
export function MonthLine({ days, hidden }: Props) {
  const values = days.map((d) => (hidden ? 1 : d.balanceCents));
  const highest = Math.max(0, ...values);
  const lowest = Math.max(0, ...values.map((v) => -v));
  const scale = (hidden ? HEIGHT / 2 : HEIGHT) / (highest + lowest || 1);

  const first = days[0];
  const last = days[days.length - 1];
  const today = days.find((d) => d.kind === 'today');
  const month = monthName(first.date.slice(0, 7));
  const description = hidden
    ? `Saldo dia a dia em ${month}, oculto`
    : `Saldo dia a dia em ${month}: começa em ${formatCents(first.balanceCents)} e termina em ${formatCents(last.balanceCents)}`;

  return (
    <View accessible accessibilityLabel={description}>
      <View style={styles.chart}>
        {days.map((day, index) => {
          const value = values[index];
          const height = Math.max(2, Math.abs(value) * scale);
          return (
            <View key={day.date} style={styles.column}>
              <View style={[styles.above, { height: highest * scale || 2 }]}>
                {value >= 0 ? (
                  <View
                    testID="month-bar"
                    style={{ height, backgroundColor: BAR_COLOR[day.kind] }}
                  />
                ) : null}
              </View>
              {lowest > 0 ? (
                <View style={{ height: lowest * scale }}>
                  {value < 0 ? (
                    <View testID="month-bar" style={{ height, backgroundColor: colors.expense }} />
                  ) : null}
                </View>
              ) : null}
            </View>
          );
        })}
      </View>
      <View style={styles.axis}>
        <Text style={styles.axisText}>1</Text>
        {today ? (
          <Text style={styles.axisText}>hoje é dia {Number(today.date.slice(8))}</Text>
        ) : null}
        <Text style={styles.axisText}>{days.length}</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  chart: { flexDirection: 'row', gap: 2 },
  column: { flex: 1 },
  above: { justifyContent: 'flex-end' },
  axis: { flexDirection: 'row', justifyContent: 'space-between', marginTop: spacing.xs },
  axisText: { ...typography.caption, color: colors.inkMuted },
});
