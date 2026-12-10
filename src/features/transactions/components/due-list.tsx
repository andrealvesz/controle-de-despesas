import { Pressable, StyleSheet, Text, useWindowDimensions, View } from 'react-native';
import { MoneyText } from '@/features/settings';
import { colors, fonts, spacing, typography } from '@/shared/theme';
import { formatDayMonth } from '@/shared/utils/date';
import type { Transaction } from '../types';

const MAX_UPCOMING = 5;

type Props = {
  overdue: Transaction[];
  upcoming: Transaction[];
  emptyText: string;
  onPress: (id: string) => void;
  onTogglePaid: (transaction: Transaction) => void;
};

const total = (items: Transaction[], type: Transaction['type']) =>
  items.filter((t) => t.type === type).reduce((sum, t) => sum + t.amountCents, 0);

/** "Vence a seguir": atrasados primeiro, depois os próximos do mês. */
export function DueList({ overdue, upcoming, emptyText, onPress, onTogglePaid }: Props) {
  const { fontScale } = useWindowDimensions();
  const toPay = total(overdue, 'expense');
  const toReceive = total(overdue, 'income');
  const hidden = upcoming.length - MAX_UPCOMING;

  const row = (t: Transaction, late: boolean) => {
    const verb = t.type === 'income' ? 'recebido' : 'pago';
    return (
      <View key={t.id} style={styles.row}>
        <Pressable
          accessibilityRole="button"
          onPress={() => onPress(t.id)}
          style={[styles.main, { minWidth: 220 * fontScale }]}
        >
          <Text style={[styles.date, late && styles.late]}>{formatDayMonth(t.date)}</Text>
          <View style={styles.info}>
            <Text style={styles.description}>
              {t.description}
              {t.installment ? `, ${t.installment.number} de ${t.installment.total}` : ''}
            </Text>
            <Text style={[styles.amount, t.type === 'income' && styles.income]}>
              {t.type === 'income' ? '+' : ''}
              <MoneyText cents={t.amountCents} />
            </Text>
          </View>
        </Pressable>
        <Pressable accessibilityRole="button" onPress={() => onTogglePaid(t)} style={styles.action}>
          <Text style={styles.actionText}>Marcar {verb}</Text>
        </Pressable>
      </View>
    );
  };

  return (
    <View>
      <Text accessibilityRole="header" style={styles.title}>
        Vence a seguir
      </Text>
      {overdue.length > 0 ? (
        <View style={styles.summary}>
          <Text style={[styles.summaryText, styles.late]}>
            {overdue.length} {overdue.length === 1 ? 'conta atrasada' : 'contas atrasadas'}
          </Text>
          {toPay > 0 ? (
            <Text style={styles.summaryText}>
              A pagar: <MoneyText cents={toPay} />
            </Text>
          ) : null}
          {toReceive > 0 ? (
            <Text style={styles.summaryText}>
              A receber: <MoneyText cents={toReceive} />
            </Text>
          ) : null}
        </View>
      ) : null}
      {overdue.map((t) => row(t, true))}
      {upcoming.slice(0, MAX_UPCOMING).map((t) => row(t, false))}
      {hidden > 0 ? (
        <Text style={styles.more}>Mais {hidden} até o fim do mês, na aba Lançamentos.</Text>
      ) : null}
      {overdue.length + upcoming.length === 0 ? <Text style={styles.more}>{emptyText}</Text> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  title: { ...typography.heading, color: colors.ink, marginBottom: spacing.xs },
  summary: { flexDirection: 'row', flexWrap: 'wrap', columnGap: spacing.md },
  summaryText: { ...typography.bodyStrong, color: colors.ink },
  row: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
    gap: spacing.sm,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: colors.border,
  },
  main: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.compact,
    paddingVertical: spacing.compact,
  },
  date: { ...typography.bodyStrong, fontFamily: fonts.extrabold, color: colors.ink, minWidth: 44 },
  late: { color: colors.expense },
  info: { flex: 1 },
  description: { ...typography.body, color: colors.ink },
  amount: { ...typography.bodyStrong, color: colors.ink },
  income: { color: colors.income },
  action: { minHeight: 44, justifyContent: 'center', marginLeft: 'auto' },
  actionText: { ...typography.label, color: colors.primary },
  more: { ...typography.caption, color: colors.inkMuted, paddingVertical: spacing.sm },
});
