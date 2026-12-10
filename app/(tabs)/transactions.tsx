import { useRouter } from 'expo-router';
import { useMemo, useState } from 'react';
import { FlatList, StyleSheet, Text, TextInput, View } from 'react-native';
import {
  MonthSelector,
  TransactionItem,
  useLabels,
  useMonthStore,
  useMonthSummary,
  useMonthTransactions,
  useTogglePaid,
  useTransactions,
} from '@/features/transactions';
import { useAccounts } from '@/features/accounts';
import { useCategories } from '@/features/categories';
import { MoneyText, PrivacyButton } from '@/features/settings';
import {
  Button,
  Chip,
  ChipRow,
  EmptyState,
  HeaderNote,
  ReadError,
  ScreenHeader,
  Skeleton,
  SkeletonRows,
  StatusStrip,
  headerValueStyle,
} from '@/shared/components';
import { colors, radius, spacing, typography, inputText } from '@/shared/theme';
import { monthName, todayISO } from '@/shared/utils/date';
import { readState } from '@/shared/utils/read-state';

type Filter = 'all' | 'expense' | 'income' | 'pending';

const FILTERS: { key: Filter; label: string }[] = [
  { key: 'all', label: 'Todos' },
  { key: 'expense', label: 'Despesas' },
  { key: 'income', label: 'Receitas' },
  { key: 'pending', label: 'Pendentes' },
];

export default function TransactionsScreen() {
  const router = useRouter();
  const monthKey = useMonthStore((s) => s.monthKey);
  const { data: transactions } = useMonthTransactions(monthKey);
  const labels = useLabels();
  const read = readState(useTransactions(), useAccounts(), useCategories());
  const togglePaid = useTogglePaid();
  const summary = useMonthSummary(monthKey);
  const [filter, setFilter] = useState<Filter>('all');
  const [search, setSearch] = useState('');

  const visible = useMemo(() => {
    const term = search.trim().toLowerCase();
    return transactions.filter((t) => {
      if (filter === 'expense' && t.type !== 'expense') return false;
      if (filter === 'income' && t.type !== 'income') return false;
      if (filter === 'pending' && (t.paid || labels.isCard(t.accountId) || t.type === 'transfer'))
        return false;
      if (!term) return true;
      return (
        t.description.toLowerCase().includes(term) ||
        t.tags.some((tag) => tag.toLowerCase().includes(term))
      );
    });
  }, [transactions, filter, search, labels]);

  const today = todayISO();

  return (
    <View style={styles.container}>
      <StatusStrip />
      <FlatList
        bounces={false}
        ListHeaderComponent={
          <View style={styles.listHeader}>
            <ScreenHeader
              title="Lançamentos"
              action={<PrivacyButton color={colors.onNight} />}
              label={read.failed ? undefined : `Saiu em ${monthName(monthKey)}`}
              value={
                read.loading ? (
                  <Skeleton onNight height={headerValueStyle.lineHeight} width="70%" />
                ) : read.failed ? null : (
                  <MoneyText
                    cents={summary.expenseCents}
                    numberOfLines={1}
                    adjustsFontSizeToFit
                    style={headerValueStyle}
                  />
                )
              }
            >
              {read.ready ? (
                <HeaderNote prefix="Entrou">
                  <MoneyText cents={summary.incomeCents} />
                </HeaderNote>
              ) : null}
              <TextInput
                value={search}
                onChangeText={setSearch}
                placeholder="Buscar por descrição ou tag"
                accessibilityLabel="Buscar por descrição ou tag"
                placeholderTextColor={colors.inkMuted}
                style={styles.search}
              />
              <MonthSelector />
            </ScreenHeader>
            <View style={styles.filters}>
              <ChipRow>
                {FILTERS.map((f) => (
                  <Chip
                    key={f.key}
                    label={f.label}
                    selected={f.key === filter}
                    onPress={() => setFilter(f.key)}
                  />
                ))}
              </ChipRow>
            </View>
          </View>
        }
        data={read.ready ? visible : []}
        keyExtractor={(t) => t.id}
        contentContainerStyle={styles.list}
        ListEmptyComponent={
          <View style={styles.row}>
            {read.failed ? (
              <ReadError onRetry={read.retry} />
            ) : read.loading ? (
              <SkeletonRows count={5} />
            ) : (
              <EmptyState
                title="Nenhum lançamento"
                hint="Toque em “Novo lançamento” para começar."
              />
            )}
          </View>
        }
        renderItem={({ item }) => (
          <View style={styles.row}>
            <TransactionItem
              transaction={item}
              categoryLabel={labels.categoryLabel(item.categoryId)}
              accountName={labels.accountName(item.accountId)}
              isCardPurchase={labels.isCard(item.accountId)}
              onPress={() => router.push({ pathname: '/transaction', params: { id: item.id } })}
              onTogglePaid={() => togglePaid(item)}
            />
          </View>
        )}
      />
      {read.ready ? (
        <View style={styles.footer}>
          <Text style={styles.footerHint}>Hoje: {today.split('-').reverse().join('/')}</Text>
          <Button title="+ Novo lançamento" onPress={() => router.push('/transaction')} />
        </View>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  listHeader: { marginBottom: spacing.xs },
  filters: { paddingHorizontal: spacing.md, paddingTop: spacing.compact },
  row: { paddingHorizontal: spacing.md },
  search: {
    ...inputText,
    minHeight: 44,
    paddingVertical: spacing.sm,
    backgroundColor: colors.surface,
    borderRadius: radius.md,
    paddingHorizontal: spacing.compact,
    marginTop: spacing.compact,
    color: colors.ink,
  },
  list: { paddingBottom: spacing.md },
  footer: {
    padding: spacing.md,
    gap: spacing.xs,
    borderTopWidth: 1,
    borderTopColor: colors.border,
  },
  footerHint: { color: colors.inkMuted, ...typography.caption, textAlign: 'center' },
});
