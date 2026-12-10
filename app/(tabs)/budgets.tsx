import { useState } from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import {
  BudgetItem,
  useBudgetProgress,
  useBudgets,
  useRemoveBudget,
  useSetBudget,
} from '@/features/budgets';
import { CategoryChips, useCategories } from '@/features/categories';
import { MoneyText, PrivacyButton } from '@/features/settings';
import { MonthSelector, useMonthStore, useTransactions } from '@/features/transactions';
import {
  Button,
  Card,
  EmptyState,
  Field,
  HeaderNote,
  ReadError,
  ScreenHeader,
  Skeleton,
  SkeletonRows,
  StatusStrip,
  headerValueStyle,
} from '@/shared/components';
import { colors, spacing, typography } from '@/shared/theme';
import { parseToCents, sanitizeMoney } from '@/shared/utils/money';
import { readState } from '@/shared/utils/read-state';

export default function BudgetsScreen() {
  const monthKey = useMonthStore((s) => s.monthKey);
  const progress = useBudgetProgress(monthKey);
  const categoriesQuery = useCategories();
  const categories = categoriesQuery.data ?? [];
  const read = readState(useBudgets(), useTransactions(), categoriesQuery);
  const setBudget = useSetBudget();
  const removeBudget = useRemoveBudget();

  const [categoryId, setCategoryId] = useState<string | undefined>();
  const [limit, setLimit] = useState('');
  const [error, setError] = useState<string | null>(null);

  const save = () => {
    const limitCents = parseToCents(limit);
    if (!categoryId) return setError('Escolha uma categoria.');
    if (!limitCents) return setError('Informe um limite maior que zero.');
    setError(null);
    setBudget.mutate({ categoryId, limitCents });
    setLimit('');
    setCategoryId(undefined);
  };

  const labelOf = (id: string) => {
    const category = categories.find((c) => c.id === id);
    return category ? `${category.icon} ${category.name}` : 'Categoria removida';
  };

  const remainingCents = progress.reduce((sum, p) => sum + p.remainingCents, 0);
  const exceeded = progress.filter((p) => p.remainingCents < 0);
  const exceededName = categories.find((c) => c.id === exceeded[0]?.budget.categoryId)?.name;

  return (
    <View style={styles.screen}>
      <StatusStrip />
      <ScrollView bounces={false}>
        <ScreenHeader
          title="Orçamentos"
          action={<PrivacyButton color={colors.onNight} />}
          label={
            read.failed
              ? undefined
              : read.ready && progress.length === 0
                ? 'Defina um orçamento'
                : remainingCents < 0
                  ? 'Passou do orçamento em'
                  : 'Ainda pode gastar'
          }
          value={
            read.loading ? (
              <Skeleton onNight height={headerValueStyle.lineHeight} width="70%" />
            ) : read.failed || progress.length === 0 ? null : (
              <MoneyText
                cents={Math.abs(remainingCents)}
                numberOfLines={1}
                adjustsFontSizeToFit
                style={headerValueStyle}
              />
            )
          }
        >
          {read.ready && exceeded.length > 0 ? (
            <HeaderNote alert>
              {exceeded.length === 1
                ? `${exceededName ?? 'Uma categoria'} estourou`
                : `${exceeded.length} categorias estouraram`}
            </HeaderNote>
          ) : null}
          <MonthSelector />
        </ScreenHeader>
        <View style={styles.content}>
          {read.failed ? (
            <ReadError onRetry={read.retry} />
          ) : read.loading ? (
            <SkeletonRows count={3} />
          ) : progress.length === 0 ? (
            <EmptyState
              title="Nenhum orçamento"
              hint="Defina um limite mensal por categoria abaixo."
            />
          ) : (
            progress.map((item) => (
              <BudgetItem
                key={item.budget.id}
                progress={item}
                label={labelOf(item.budget.categoryId)}
                onRemove={() => removeBudget.mutate(item.budget.id)}
              />
            ))
          )}

          {read.ready ? (
            <Card style={styles.form}>
              <Text style={styles.title}>Definir limite mensal</Text>
              <View style={styles.group}>
                <CategoryChips
                  categories={categories}
                  kind="expense"
                  value={categoryId}
                  onChange={setCategoryId}
                />
              </View>
              <Field
                label="Limite"
                value={limit}
                onChangeText={(text) => setLimit(sanitizeMoney(text))}
                keyboardType="decimal-pad"
                placeholder="0,00"
              />
              {error ? <Text style={styles.error}>{error}</Text> : null}
              <Button title="Salvar orçamento" onPress={save} />
              <Text style={styles.hint}>
                Se a categoria já tem orçamento, o limite é atualizado.
              </Text>
            </Card>
          ) : null}
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1 },
  content: { padding: spacing.md, gap: spacing.md },
  form: { gap: spacing.md },
  group: { gap: spacing.sm },
  title: { color: colors.ink, ...typography.heading },
  error: { ...typography.body, color: colors.expense },
  hint: { color: colors.inkMuted, ...typography.caption },
});
