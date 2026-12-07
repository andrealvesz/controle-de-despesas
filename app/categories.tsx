import { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import {
  useCategories,
  useCreateCategory,
  useDeleteCategory,
  type CategoryKind,
} from '@/features/categories';
import { Button, Card, Chip, ChipRow, Field } from '@/shared/components';
import { colors, spacing, typography } from '@/shared/theme';

export default function CategoriesScreen() {
  const { data: categories = [] } = useCategories();
  const create = useCreateCategory();
  const remove = useDeleteCategory();

  const [kind, setKind] = useState<CategoryKind>('expense');
  const [name, setName] = useState('');
  const [icon, setIcon] = useState('🏷️');
  const [error, setError] = useState<string | null>(null);

  const save = () => {
    if (!name.trim()) return setError('Informe um nome.');
    setError(null);
    create.mutate({ name: name.trim(), icon: icon.trim() || '🏷️', kind });
    setName('');
  };

  return (
    <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
      <Card style={styles.form}>
        <Text style={styles.title}>Nova categoria</Text>
        <ChipRow>
          <Chip label="Despesa" selected={kind === 'expense'} onPress={() => setKind('expense')} />
          <Chip label="Receita" selected={kind === 'income'} onPress={() => setKind('income')} />
        </ChipRow>
        <Field label="Nome" value={name} onChangeText={setName} />
        <Field label="Ícone (emoji)" value={icon} onChangeText={setIcon} maxLength={4} />
        {error ? <Text style={styles.error}>{error}</Text> : null}
        <Button title="Adicionar" onPress={save} />
      </Card>

      {(['expense', 'income'] as const).map((k) => (
        <View key={k} style={styles.section}>
          <Text style={styles.title}>{k === 'expense' ? 'Despesas' : 'Receitas'}</Text>
          {categories
            .filter((c) => c.kind === k)
            .map((c) => (
              <View key={c.id} style={styles.row}>
                <Text style={styles.name}>
                  {c.icon} {c.name}
                </Text>
                <Pressable
                  onPress={() => remove.mutate(c.id)}
                  hitSlop={8}
                  accessibilityLabel={`Remover ${c.name}`}
                >
                  <Text style={styles.remove}>Remover</Text>
                </Pressable>
              </View>
            ))}
        </View>
      ))}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  content: { padding: spacing.md, gap: spacing.md },
  form: { gap: spacing.md },
  section: { gap: spacing.xs },
  title: { color: colors.ink, ...typography.heading },
  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: spacing.sm,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: colors.border,
  },
  name: { color: colors.ink, ...typography.body },
  remove: { color: colors.expense, ...typography.caption },
  error: { ...typography.body, color: colors.expense },
});
