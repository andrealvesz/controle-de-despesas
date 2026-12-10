import { Pressable, StyleSheet, Text, useWindowDimensions, View } from 'react-native';
import { MoneyText } from '@/features/settings';
import { colors, fonts, spacing, typography } from '@/shared/theme';
import { formatDayMonth } from '@/shared/utils/date';
import type { OpenInvoice, Transaction } from '../types';

const MAX_UPCOMING = 5;

type Props = {
  overdue: Transaction[];
  upcoming: Transaction[];
  invoices: { overdue: OpenInvoice[]; upcoming: OpenInvoice[] };
  emptyText: string;
  onPress: (id: string) => void;
  onTogglePaid: (transaction: Transaction) => void;
  onOpenInvoice: (invoice: OpenInvoice) => void;
  onPayInvoice: (invoice: OpenInvoice) => void;
};

/** Uma linha da lista: um lançamento pendente ou uma fatura de cartão. */
type Item = {
  key: string;
  date: string;
  description: string;
  amountCents: number;
  income: boolean;
  action: string;
  actionHint?: string;
  onOpen: () => void;
  onAction: () => void;
};

const total = (items: Item[], income: boolean) =>
  items.filter((i) => i.income === income).reduce((sum, i) => sum + i.amountCents, 0);

/** "Vence a seguir": atrasados primeiro, depois os próximos do mês. */
export function DueList({
  overdue,
  upcoming,
  invoices,
  emptyText,
  onPress,
  onTogglePaid,
  onOpenInvoice,
  onPayInvoice,
}: Props) {
  const { fontScale } = useWindowDimensions();

  const fromTransaction = (t: Transaction): Item => ({
    key: t.id,
    date: t.date,
    description: t.installment
      ? `${t.description}, ${t.installment.number} de ${t.installment.total}`
      : t.description,
    amountCents: t.amountCents,
    income: t.type === 'income',
    action: `Marcar ${t.type === 'income' ? 'recebido' : 'pago'}`,
    onOpen: () => onPress(t.id),
    onAction: () => onTogglePaid(t),
  });
  const fromInvoice = (invoice: OpenInvoice): Item => ({
    key: `${invoice.cardId}-${invoice.dueDate}`,
    date: invoice.dueDate,
    description: `Fatura do ${invoice.cardName}`,
    amountCents: invoice.amountCents,
    income: false,
    action: 'Pagar',
    actionHint: `Pagar fatura do ${invoice.cardName}`,
    onOpen: () => onOpenInvoice(invoice),
    onAction: () => onPayInvoice(invoice),
  });
  const merge = (transactions: Transaction[], bills: OpenInvoice[]) =>
    [...transactions.map(fromTransaction), ...bills.map(fromInvoice)].sort((a, b) =>
      a.date.localeCompare(b.date),
    );

  const late = merge(overdue, invoices.overdue);
  const next = merge(upcoming, invoices.upcoming);
  const toPay = total(late, false);
  const toReceive = total(late, true);
  const hidden = next.length - MAX_UPCOMING;

  const row = (item: Item, isLate: boolean) => (
    <View key={item.key} style={styles.row}>
      <Pressable
        accessibilityRole="button"
        onPress={item.onOpen}
        style={[styles.main, { minWidth: 220 * fontScale }]}
      >
        <Text style={[styles.date, isLate && styles.late]}>{formatDayMonth(item.date)}</Text>
        <View style={styles.info}>
          <Text style={styles.description}>{item.description}</Text>
          <Text style={[styles.amount, item.income && styles.income]}>
            {item.income ? '+' : ''}
            <MoneyText cents={item.amountCents} />
          </Text>
        </View>
      </Pressable>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={item.actionHint}
        onPress={item.onAction}
        style={styles.action}
      >
        <Text style={styles.actionText}>{item.action}</Text>
      </Pressable>
    </View>
  );

  return (
    <View>
      <Text accessibilityRole="header" style={styles.title}>
        Vence a seguir
      </Text>
      {late.length > 0 ? (
        <View style={styles.summary}>
          <Text style={[styles.summaryText, styles.late]}>
            {late.length} {late.length === 1 ? 'conta atrasada' : 'contas atrasadas'}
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
      {late.map((item) => row(item, true))}
      {next.slice(0, MAX_UPCOMING).map((item) => row(item, false))}
      {hidden > 0 ? <Text style={styles.more}>Mais {hidden} até o fim do mês.</Text> : null}
      {late.length + next.length === 0 ? <Text style={styles.more}>{emptyText}</Text> : null}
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
