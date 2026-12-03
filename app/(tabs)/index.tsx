import { useRouter } from 'expo-router';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { MoneyText } from '@/features/settings';
import {
  MonthSelector,
  SummaryCard,
  TransactionItem,
  useLabels,
  useMonthStore,
  useMonthSummary,
  useMonthTransactions,
  useTogglePaid,
} from '@/features/transactions';
import { Button, Card, EmptyState } from '@/shared/components';
import { colors, spacing, typography } from '@/shared/theme';

export default function SummaryScreen() {
  const router = useRouter();
  const monthKey = useMonthStore((s) => s.monthKey);
  const summary = useMonthSummary(monthKey);
  const { data: transactions } = useMonthTransactions(monthKey);
  const labels = useLabels();
  const togglePaid = useTogglePaid();

  return (
    <ScrollView contentContainerStyle={styles.content}>
      <MonthSelector />
      <SummaryCard summary={summary} />

      {summary.overdueCount > 0 ? (
        <Card style={styles.alert}>
          <Text style={styles.alertTitle}>
            {summary.overdueCount}{' '}
            {summary.overdueCount === 1 ? 'conta atrasada' : 'contas atrasadas'}
          </Text>
          <Text style={styles.alertText}>
            A pagar: <MoneyText cents={summary.overdueExpenseCents} style={styles.alertStrong} />
            {summary.overdueIncomeCents > 0 ? (
              <>
                {' '}
                · A receber:{' '}
                <MoneyText cents={summary.overdueIncomeCents} style={styles.alertStrong} />
              </>
            ) : null}
          </Text>
        </Card>
      ) : null}

      <Button title="+ Novo lançamento" onPress={() => router.push('/transaction')} />

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Últimos lançamentos</Text>
        {transactions.length === 0 ? (
          <EmptyState
            title="Nada por aqui ainda"
            hint="Crie uma conta na aba Contas e faça seu primeiro lançamento."
          />
        ) : (
          transactions
            .slice(0, 5)
            .map((t) => (
              <TransactionItem
                key={t.id}
                transaction={t}
                categoryLabel={labels.categoryLabel(t.categoryId)}
                accountName={labels.accountName(t.accountId)}
                isCardPurchase={labels.isCard(t.accountId)}
                onPress={() => router.push({ pathname: '/transaction', params: { id: t.id } })}
                onTogglePaid={() => togglePaid(t)}
              />
            ))
        )}
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  content: { padding: spacing.md, gap: spacing.md },
  section: { gap: spacing.xs },
  sectionTitle: { ...typography.heading, color: colors.ink },
  alert: { backgroundColor: colors.warningSoft, borderColor: colors.warning, gap: spacing.xs },
  alertTitle: { color: colors.warning, fontWeight: '700' },
  alertText: { color: colors.ink },
  alertStrong: { fontWeight: '700', color: colors.ink },
});
