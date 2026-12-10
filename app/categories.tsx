import { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import {
  useCategories,
  useCreateCategory,
  useDeleteCategory,
  type CategoryKind,
} from '@/features/categories';
import { Button, Chip, ChipRow, Field, FormTop, HeroField } from '@/shared/components';
import { colors, spacing, touchTarget, typography } from '@/shared/theme';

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
    <ScrollView keyboardShouldPersistTaps="handled">
      <FormTop>
        <ChipRow>
          <Chip
            onNight
            label="Despesa"
            selected={kind === 'expense'}
            onPress={() => setKind('expense')}
          />
          <Chip
            onNight
            label="Receita"
            selected={kind === 'income'}
            onPress={() => setKind('income')}
          />
        </ChipRow>
        <HeroField label="Nome" value={name} onChangeText={setName} placeholder="Ex.: Academia" />
      </FormTop>

      <View style={styles.content}>
        <Field label="Ícone (emoji)" value={icon} onChangeText={setIcon} maxLength={4} />
        {error ? <Text style={styles.error}>{error}</Text> : null}
        <Button title="Adicionar" onPress={save} />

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
                    accessibilityRole="button"
                    onPress={() => remove.mutate(c.id)}
                    style={styles.action}
                    accessibilityLabel={`Remover ${c.name}`}
                  >
                    <Text style={styles.remove}>Remover</Text>
                  </Pressable>
                </View>
              ))}
          </View>
        ))}
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  content: { padding: spacing.md, gap: spacing.md },
  section: { gap: spacing.xs },
  title: { color: colors.ink, ...typography.heading },
  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: spacing.sm,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: colors.border,
  },
  name: { color: colors.ink, flexShrink: 1, ...typography.body },
  action: {
    minHeight: touchTarget,
    minWidth: touchTarget,
    alignItems: 'flex-end',
    justifyContent: 'center',
  },
  remove: { color: colors.expense, ...typography.caption },
  error: { ...typography.body, color: colors.expense },
});
