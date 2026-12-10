import { useRouter } from 'expo-router';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { useAccounts } from '@/features/accounts';
import { useCategories } from '@/features/categories';
import { MoneyText, PrivacyButton, useSettingsStore } from '@/features/settings';
import {
  DueList,
  MonthLine,
  MonthSelector,
  TransactionItem,
  useLabels,
  useDailyBalances,
  useDueInvoices,
  useDueTransactions,
  useMonthStore,
  useMonthSummary,
  useMonthTransactions,
  useTogglePaid,
  useTransactions,
} from '@/features/transactions';
import {
  Button,
  EmptyState,
  HeaderNote,
  ReadError,
  ScreenHeader,
  Skeleton,
  SkeletonRows,
  StatusStrip,
  headerValueStyle,
} from '@/shared/components';
import { colors, fonts, spacing, typography } from '@/shared/theme';
import { currentMonthKey } from '@/shared/utils/date';
import { readState } from '@/shared/utils/read-state';

function scoreLabel(score: number): string {
  if (score >= 75) return 'Excelente';
  if (score >= 50) return 'Equilibrada';
  if (score >= 25) return 'Atenção';
  return 'Crítica';
}

export default function SummaryScreen() {
  const router = useRouter();
  const monthKey = useMonthStore((s) => s.monthKey);
  const summary = useMonthSummary(monthKey);
  const { data: transactions } = useMonthTransactions(monthKey);
  const labels = useLabels();
  const togglePaid = useTogglePaid();
  const accounts = useAccounts();
  const read = readState(accounts, useTransactions(), useCategories());
  const days = useDailyBalances(monthKey);
  const due = useDueTransactions(monthKey);
  const invoices = useDueInvoices(monthKey);
  const privacyMode = useSettingsStore((s) => s.privacyMode);

  // O que está em "Vence a seguir" não se repete em "Últimos lançamentos".
  const dueIds = new Set([...due.overdue, ...due.upcoming].map((t) => t.id));
  const recent = transactions.filter((t) => !dueIds.has(t.id)).slice(0, 5);
  const openTransaction = (id: string) => router.push({ pathname: '/transaction', params: { id } });

  const current = currentMonthKey();
  const firstUse = read.ready && accounts.data?.length === 0;
  // O topo fala do mês escolhido: fechamento, saldo de hoje ou previsão.
  const hero =
    monthKey < current
      ? { label: 'Fechou o mês com', cents: days[days.length - 1].balanceCents }
      : monthKey > current
        ? { label: 'Previsão para o fim do mês', cents: summary.forecastCents }
        : { label: 'Hoje você tem', cents: summary.balanceCents };

  return (
    <View style={styles.screen}>
      <StatusStrip />
      <ScrollView bounces={false}>
        <ScreenHeader
          title="Resumo"
          action={<PrivacyButton color={colors.onNight} />}
          label={read.failed ? undefined : firstUse ? 'Comece cadastrando uma conta' : hero.label}
          value={
            read.loading ? (
              <Skeleton onNight height={headerValueStyle.lineHeight} width="70%" />
            ) : read.failed || firstUse ? null : (
              <MoneyText
                cents={hero.cents}
                numberOfLines={1}
                adjustsFontSizeToFit
                style={headerValueStyle}
              />
            )
          }
        >
          {firstUse ? (
            <View style={styles.firstUse}>
              <Button
                title="Cadastrar conta"
                variant="secondary"
                onPress={() => router.push('/account')}
              />
            </View>
          ) : read.ready && monthKey === current ? (
            <HeaderNote prefix="Fecha o mês com">
              <MoneyText cents={summary.forecastCents} />
            </HeaderNote>
          ) : null}
          <MonthSelector />
        </ScreenHeader>
        <View style={styles.content}>
          {read.failed ? (
            <ReadError onRetry={read.retry} />
          ) : read.loading ? (
            <>
              <Skeleton height={112} />
              <SkeletonRows />
            </>
          ) : (
            <>
              {!firstUse ? (
                <>
                  <MonthLine days={days} hidden={privacyMode} />
                  <DueList
                    overdue={due.overdue}
                    upcoming={due.upcoming}
                    invoices={invoices}
                    emptyText={
                      monthKey < current ? 'Nada pendente neste mês' : 'Nada vence até o fim do mês'
                    }
                    onPress={openTransaction}
                    onTogglePaid={togglePaid}
                    onOpenInvoice={({ cardId }) =>
                      router.push({ pathname: '/invoice', params: { cardId } })
                    }
                    onPayInvoice={({ cardId, amountCents }) =>
                      router.push({
                        pathname: '/transaction',
                        params: { payCard: cardId, amount: String(amountCents) },
                      })
                    }
                  />
                </>
              ) : null}

              <View style={styles.totals}>
                <Text style={styles.total}>
                  Entrou <MoneyText cents={summary.incomeCents} style={styles.income} />
                </Text>
                <Text style={styles.total}>
                  Saiu <MoneyText cents={summary.expenseCents} style={styles.strong} />
                </Text>
              </View>
              {summary.healthScore !== null ? (
                <Text style={styles.health}>
                  Saúde financeira: {summary.healthScore}/100, {scoreLabel(summary.healthScore)}
                </Text>
              ) : null}

              <Button title="+ Novo lançamento" onPress={() => router.push('/transaction')} />

              {transactions.length === 0 ? (
                <EmptyState
                  title="Nada por aqui ainda"
                  hint="Crie uma conta na aba Contas e faça seu primeiro lançamento."
                />
              ) : recent.length > 0 ? (
                <View style={styles.section}>
                  <Text style={styles.sectionTitle}>Últimos lançamentos</Text>
                  {recent.map((t) => (
                    <TransactionItem
                      key={t.id}
                      transaction={t}
                      categoryLabel={labels.categoryLabel(t.categoryId)}
                      accountName={labels.accountName(t.accountId)}
                      isCardPurchase={labels.isCard(t.accountId)}
                      onPress={() => openTransaction(t.id)}
                      onTogglePaid={() => togglePaid(t)}
                    />
                  ))}
                </View>
              ) : null}
            </>
          )}
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1 },
  content: { padding: spacing.md, gap: spacing.md },
  firstUse: { paddingVertical: spacing.md },
  totals: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    gap: spacing.sm,
  },
  total: { ...typography.body, color: colors.ink },
  income: { fontFamily: fonts.semibold, color: colors.income },
  strong: { fontFamily: fonts.semibold, color: colors.ink },
  health: { ...typography.caption, color: colors.inkMuted },
  section: { gap: spacing.xs },
  sectionTitle: { ...typography.heading, color: colors.ink },
});
