import { Ionicons } from '@expo/vector-icons';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useAccounts } from '@/features/accounts';
import { MoneyText } from '@/features/settings';
import {
  TransactionItem,
  useCurrentInvoiceMonth,
  useInvoice,
  useLabels,
  useTogglePaid,
} from '@/features/transactions';
import { Card, EmptyState } from '@/shared/components';
import { colors, spacing, touchTarget, typography } from '@/shared/theme';
import { addMonthsToKey, formatDateBR, monthLabel } from '@/shared/utils/date';

export default function InvoiceScreen() {
  const router = useRouter();
  const { cardId } = useLocalSearchParams<{ cardId?: string }>();
  const { data: accounts = [] } = useAccounts();
  const card = accounts.find((a) => a.id === cardId);
  const currentKey = useCurrentInvoiceMonth(cardId);
  const [selectedKey, setSelectedKey] = useState<string | undefined>();
  const monthKey = selectedKey ?? currentKey ?? '';
  const invoice = useInvoice(cardId, monthKey);
  const labels = useLabels();
  const togglePaid = useTogglePaid();

  if (!card || !invoice) return <EmptyState title="Cartão não encontrado" />;

  return (
    <ScrollView contentContainerStyle={styles.content}>
      <Text style={styles.cardName}>{card.name}</Text>
      <View style={styles.selector}>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Fatura anterior"
          onPress={() => setSelectedKey(addMonthsToKey(monthKey, -1))}
          style={styles.arrow}
        >
          <Ionicons name="chevron-back" size={24} color={colors.ink} />
        </Pressable>
        <Text style={styles.month}>Fatura de {monthLabel(monthKey)}</Text>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Próxima fatura"
          onPress={() => setSelectedKey(addMonthsToKey(monthKey, 1))}
          style={styles.arrow}
        >
          <Ionicons name="chevron-forward" size={24} color={colors.ink} />
        </Pressable>
      </View>

      <Card style={styles.summary}>
        <Text style={styles.muted}>Total da fatura</Text>
        <MoneyText cents={invoice.totalCents} style={styles.total} />
        <Text style={styles.muted}>
          Compras de {formatDateBR(invoice.start)} a {formatDateBR(invoice.end)}
        </Text>
        <Text style={styles.muted}>Vencimento: {formatDateBR(invoice.dueDate)}</Text>
        <Text style={styles.hint}>
          Para pagar, crie uma Transferência da sua conta para este cartão.
        </Text>
      </Card>

      {invoice.transactions.length === 0 ? (
        <EmptyState title="Sem compras nesta fatura" />
      ) : (
        invoice.transactions.map((t) => (
          <TransactionItem
            key={t.id}
            transaction={t}
            categoryLabel={labels.categoryLabel(t.categoryId)}
            isCardPurchase
            onPress={() => router.push({ pathname: '/transaction', params: { id: t.id } })}
            onTogglePaid={() => togglePaid(t)}
          />
        ))
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  content: { padding: spacing.md, gap: spacing.md },
  cardName: { ...typography.title, color: colors.ink },
  selector: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  month: { ...typography.heading, color: colors.ink, flexShrink: 1, textAlign: 'center' },
  arrow: {
    width: touchTarget,
    height: touchTarget,
    alignItems: 'center',
    justifyContent: 'center',
  },
  summary: { gap: spacing.xs },
  total: { ...typography.display, color: colors.expense },
  muted: { color: colors.inkMuted, ...typography.caption },
  hint: { color: colors.inkMuted, ...typography.caption, marginTop: spacing.xs },
});
