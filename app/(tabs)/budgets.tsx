import { useState } from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { BudgetItem, useBudgetProgress, useRemoveBudget, useSetBudget } from '@/features/budgets';
import { CategoryChips, useCategories } from '@/features/categories';
import { MonthSelector, useMonthStore } from '@/features/transactions';
import { Button, Card, EmptyState, Field } from '@/shared/components';
import { colors, spacing, typography } from '@/shared/theme';
import { parseToCents } from '@/shared/utils/money';

export default function BudgetsScreen() {
  const monthKey = useMonthStore((s) => s.monthKey);
  const progress = useBudgetProgress(monthKey);
  const { data: categories = [] } = useCategories();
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

  return (
    <ScrollView contentContainerStyle={styles.content}>
      <MonthSelector />
      {progress.length === 0 ? (
        <EmptyState title="Nenhum orçamento" hint="Defina um limite mensal por categoria abaixo." />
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
          onChangeText={setLimit}
          keyboardType="decimal-pad"
          placeholder="0,00"
        />
        {error ? <Text style={styles.error}>{error}</Text> : null}
        <Button title="Salvar orçamento" onPress={save} />
        <Text style={styles.hint}>Se a categoria já tem orçamento, o limite é atualizado.</Text>
      </Card>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  content: { padding: spacing.md, gap: spacing.md },
  form: { gap: spacing.md },
  group: { gap: spacing.sm },
  title: { color: colors.ink, ...typography.heading },
  error: { color: colors.expense },
  hint: { color: colors.inkMuted, ...typography.caption },
});
