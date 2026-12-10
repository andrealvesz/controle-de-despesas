import { Ionicons } from '@expo/vector-icons';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useAccounts } from '@/features/accounts';
import { MoneyText } from '@/features/settings';
import {
  TransactionItem,
  currentInvoiceMonthKey,
  useDefaultInvoiceMonth,
  useInvoice,
  useLabels,
  useTogglePaid,
  useTransactions,
} from '@/features/transactions';
import {
  Button,
  EmptyState,
  HeaderNote,
  headerValueStyle,
  ReadError,
  ScreenHeader,
  SkeletonRows,
} from '@/shared/components';
import { colors, spacing, touchTarget, typography } from '@/shared/theme';
import { addMonthsToKey, formatDateBR, monthLabel, todayISO } from '@/shared/utils/date';
import { readState } from '@/shared/utils/read-state';

export default function InvoiceScreen() {
  const router = useRouter();
  const { cardId } = useLocalSearchParams<{ cardId?: string }>();
  const accounts = useAccounts();
  const read = readState(accounts, useTransactions());
  const card = accounts.data?.find((a) => a.id === cardId);
  const defaultKey = useDefaultInvoiceMonth(cardId);
  const [selectedKey, setSelectedKey] = useState<string | undefined>();
  const monthKey = selectedKey ?? defaultKey ?? '';
  const invoice = useInvoice(cardId, monthKey);
  const labels = useLabels();
  const togglePaid = useTogglePaid();

  if (read.failed) return <ReadError onRetry={read.retry} />;
  if (read.loading) {
    return (
      <View style={styles.body}>
        <SkeletonRows count={4} />
      </View>
    );
  }
  if (!card || !invoice) return <EmptyState title="Cartão não encontrado" />;

  // Faturas que ainda nem começaram a receber compras não são pagas por aqui.
  const canPay =
    invoice.outstandingCents > 0 && monthKey <= currentInvoiceMonthKey(card, todayISO());

  const arrow = (label: string, icon: 'chevron-back' | 'chevron-forward', offset: number) => (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      onPress={() => setSelectedKey(addMonthsToKey(monthKey, offset))}
      style={styles.arrow}
    >
      <Ionicons name={icon} size={24} color={colors.onNight} />
    </Pressable>
  );

  return (
    <ScrollView>
      <ScreenHeader
        title={card.name}
        label="Total da fatura"
        value={
          <MoneyText
            cents={invoice.totalCents}
            numberOfLines={1}
            adjustsFontSizeToFit
            style={headerValueStyle}
          />
        }
      >
        <HeaderNote prefix="Vence em">{formatDateBR(invoice.dueDate)}</HeaderNote>
        <View style={styles.selector}>
          {arrow('Fatura anterior', 'chevron-back', -1)}
          <Text style={styles.month}>Fatura de {monthLabel(monthKey)}</Text>
          {arrow('Próxima fatura', 'chevron-forward', 1)}
        </View>
      </ScreenHeader>

      <View style={styles.body}>
        <Text style={styles.muted}>
          Compras de {formatDateBR(invoice.start)} a {formatDateBR(invoice.end)}.
        </Text>

        {canPay ? (
          <View style={styles.pay}>
            {invoice.outstandingCents !== invoice.totalCents ? (
              <Text style={styles.owed}>
                Falta pagar <MoneyText cents={invoice.outstandingCents} style={styles.owed} />
              </Text>
            ) : null}
            <Button
              title="Pagar fatura"
              onPress={() =>
                router.push({
                  pathname: '/transaction',
                  params: { payCard: card.id, amount: String(invoice.outstandingCents) },
                })
              }
            />
          </View>
        ) : null}

        {invoice.transactions.length === 0 ? (
          <EmptyState title="Sem compras nesta fatura" />
        ) : (
          <View>
            {invoice.transactions.map((t) => (
              <TransactionItem
                key={t.id}
                transaction={t}
                categoryLabel={labels.categoryLabel(t.categoryId)}
                isCardPurchase
                onPress={() => router.push({ pathname: '/transaction', params: { id: t.id } })}
                onTogglePaid={() => togglePaid(t)}
              />
            ))}
          </View>
        )}
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  selector: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.sm,
    marginTop: spacing.compact,
    paddingBottom: spacing.sm,
  },
  arrow: {
    width: touchTarget,
    height: touchTarget,
    alignItems: 'center',
    justifyContent: 'center',
  },
  month: { ...typography.heading, color: colors.onNight, flexShrink: 1, textAlign: 'center' },
  body: { padding: spacing.md, gap: spacing.md },
  muted: { ...typography.caption, color: colors.inkMuted },
  pay: { gap: spacing.sm },
  owed: { ...typography.bodyStrong, color: colors.ink },
});
