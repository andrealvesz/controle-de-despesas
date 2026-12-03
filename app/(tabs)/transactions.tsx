import { useRouter } from 'expo-router';
import { useMemo, useState } from 'react';
import { FlatList, StyleSheet, Text, TextInput, View } from 'react-native';
import {
  MonthSelector,
  TransactionItem,
  useLabels,
  useMonthStore,
  useMonthTransactions,
  useTogglePaid,
} from '@/features/transactions';
import { Button, Chip, ChipRow, EmptyState } from '@/shared/components';
import { colors, radius, spacing, typography } from '@/shared/theme';
import { todayISO } from '@/shared/utils/date';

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
  const togglePaid = useTogglePaid();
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
      <View style={styles.header}>
        <MonthSelector />
        <TextInput
          value={search}
          onChangeText={setSearch}
          placeholder="Buscar por descrição ou tag"
          placeholderTextColor={colors.inkMuted}
          style={styles.search}
        />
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
      <FlatList
        data={visible}
        keyExtractor={(t) => t.id}
        contentContainerStyle={styles.list}
        ListEmptyComponent={
          <EmptyState title="Nenhum lançamento" hint="Toque em “Novo lançamento” para começar." />
        }
        renderItem={({ item }) => (
          <TransactionItem
            transaction={item}
            categoryLabel={labels.categoryLabel(item.categoryId)}
            accountName={labels.accountName(item.accountId)}
            isCardPurchase={labels.isCard(item.accountId)}
            onPress={() => router.push({ pathname: '/transaction', params: { id: item.id } })}
            onTogglePaid={() => togglePaid(item)}
          />
        )}
      />
      <View style={styles.footer}>
        <Text style={styles.footerHint}>Hoje: {today.split('-').reverse().join('/')}</Text>
        <Button title="+ Novo lançamento" onPress={() => router.push('/transaction')} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  header: { paddingHorizontal: spacing.md, paddingTop: spacing.sm, gap: spacing.sm },
  search: {
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.sm,
    paddingHorizontal: spacing.compact,
    paddingVertical: spacing.sm,
    ...typography.body,
    color: colors.ink,
  },
  list: { paddingHorizontal: spacing.md, paddingBottom: spacing.md },
  footer: {
    padding: spacing.md,
    gap: spacing.xs,
    borderTopWidth: 1,
    borderTopColor: colors.border,
  },
  footerHint: { color: colors.inkMuted, ...typography.caption, textAlign: 'center' },
});
