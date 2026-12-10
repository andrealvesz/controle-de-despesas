import { Ionicons } from '@expo/vector-icons';
import { Pressable, StyleSheet, Text, useWindowDimensions, View } from 'react-native';
import { MoneyText } from '@/features/settings';
import { colors, fonts, radius, spacing, touchTarget, typography } from '@/shared/theme';
import { formatDayMonth, todayISO } from '@/shared/utils/date';
import type { Transaction } from '../types';

type Props = {
  transaction: Transaction;
  categoryLabel?: string;
  accountName?: string;
  /** Cartões não têm "pago": o lançamento já conta na fatura. */
  isCardPurchase?: boolean;
  onPress: () => void;
  onTogglePaid: () => void;
};

// Despesa comum é neutra: o vermelho fica reservado para atraso.
const AMOUNT_COLOR = { income: colors.income, expense: colors.ink, transfer: colors.transfer };
const BUBBLE = {
  income: { bg: colors.incomeSoft, icon: 'arrow-down' },
  expense: { bg: colors.surfaceMuted, icon: 'arrow-up' },
  transfer: { bg: colors.transferSoft, icon: 'swap-horizontal' },
} as const;

export function TransactionItem({
  transaction,
  categoryLabel,
  accountName,
  isCardPurchase,
  onPress,
  onTogglePaid,
}: Props) {
  // Largura mínima do texto, que cresce com a fonte e faz o valor descer de linha.
  const { fontScale } = useWindowDimensions();
  const overdue = !transaction.paid && !isCardPurchase && transaction.date < todayISO();
  const sign = transaction.type === 'expense' ? '-' : transaction.type === 'income' ? '+' : '';
  const installment = transaction.installment
    ? ` · ${transaction.installment.number}/${transaction.installment.total}`
    : transaction.recurrenceId
      ? ' · fixa'
      : '';
  const paidLabel = transaction.type === 'income' ? 'Recebido' : 'Pago';

  return (
    <Pressable onPress={onPress} style={styles.row} accessibilityRole="button">
      <View style={[styles.bubble, { backgroundColor: BUBBLE[transaction.type].bg }]}>
        <Ionicons
          name={BUBBLE[transaction.type].icon}
          size={18}
          color={AMOUNT_COLOR[transaction.type]}
          accessibilityElementsHidden
        />
      </View>
      <View style={[styles.info, { minWidth: 130 * fontScale }]}>
        <Text style={styles.title} numberOfLines={2}>
          {transaction.description}
          <Text style={styles.muted}>{installment}</Text>
        </Text>
        <Text style={styles.muted} numberOfLines={2}>
          {formatDayMonth(transaction.date)}
          {categoryLabel ? ` · ${categoryLabel}` : ''}
          {accountName ? ` · ${accountName}` : ''}
        </Text>
        {overdue ? <Text style={styles.overdue}>Atrasado</Text> : null}
      </View>
      <View style={styles.right}>
        <Text style={[styles.amount, { color: AMOUNT_COLOR[transaction.type] }]}>
          {sign}
          <MoneyText
            cents={transaction.amountCents}
            style={[styles.amount, { color: AMOUNT_COLOR[transaction.type] }]}
          />
        </Text>
        {!isCardPurchase && transaction.type !== 'transfer' ? (
          <Pressable accessibilityRole="button" onPress={onTogglePaid} style={styles.action}>
            <Text style={[styles.toggle, transaction.paid && styles.toggleDone]}>
              {transaction.paid ? `✓ ${paidLabel}` : `Marcar ${paidLabel.toLowerCase()}`}
            </Text>
          </Pressable>
        ) : null}
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: spacing.compact,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: colors.border,
    gap: spacing.compact,
  },
  bubble: {
    width: 40,
    height: 40,
    borderRadius: radius.pill,
    alignItems: 'center',
    justifyContent: 'center',
  },
  // Alinhados pelo topo: o valor fica na linha do título, apesar do botão mais alto.
  info: { flex: 1, gap: 2, alignSelf: 'flex-start' },
  title: { ...typography.bodyStrong, color: colors.ink },
  muted: { ...typography.caption, color: colors.inkMuted },
  overdue: { ...typography.label, color: colors.expense },
  right: { alignItems: 'flex-end', alignSelf: 'flex-start', marginLeft: 'auto' },
  action: {
    minHeight: touchTarget,
    minWidth: touchTarget,
    alignItems: 'flex-end',
    paddingTop: 2,
  },
  amount: { ...typography.bodyStrong, fontFamily: fonts.extrabold },
  toggle: { ...typography.label, color: colors.primary },
  toggleDone: { color: colors.inkMuted },
});
