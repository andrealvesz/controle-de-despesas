import { Stack, useLocalSearchParams, useRouter } from 'expo-router';
import { Alert, ScrollView, StyleSheet, View } from 'react-native';
import {
  AccountForm,
  useAccounts,
  useCreateAccount,
  useDeleteAccount,
  useUpdateAccount,
  type NewAccountInput,
} from '@/features/accounts';
import { useTransactions } from '@/features/transactions';
import { Button } from '@/shared/components';
import { spacing } from '@/shared/theme';

export default function AccountScreen() {
  const router = useRouter();
  const { id } = useLocalSearchParams<{ id?: string }>();
  const { data: accounts = [] } = useAccounts();
  const { data: transactions = [] } = useTransactions();
  const existing = id ? accounts.find((a) => a.id === id) : undefined;

  const create = useCreateAccount();
  const update = useUpdateAccount();
  const remove = useDeleteAccount();

  const submit = (input: NewAccountInput) => {
    const done = { onSuccess: () => router.back() };
    if (existing) update.mutate({ ...existing, ...input }, done);
    else create.mutate(input, done);
  };

  const confirmDelete = () => {
    if (!existing) return;
    const used = transactions.some(
      (t) => t.accountId === existing.id || t.toAccountId === existing.id,
    );
    if (used) {
      Alert.alert('Conta em uso', 'Exclua ou mova os lançamentos desta conta antes de removê-la.');
      return;
    }
    Alert.alert('Excluir conta', `Remover "${existing.name}"?`, [
      { text: 'Cancelar', style: 'cancel' },
      {
        text: 'Excluir',
        style: 'destructive',
        onPress: () => remove.mutate(existing.id, { onSuccess: () => router.back() }),
      },
    ]);
  };

  return (
    <ScrollView keyboardShouldPersistTaps="handled">
      <Stack.Screen options={{ title: existing ? 'Editar conta' : 'Nova conta' }} />
      <AccountForm
        key={existing?.id ?? 'new'}
        initial={existing}
        submitting={create.isPending || update.isPending}
        onSubmit={submit}
      />
      {existing ? (
        <View style={styles.footer}>
          <Button title="Excluir conta" variant="danger" onPress={confirmDelete} />
        </View>
      ) : null}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  footer: { paddingHorizontal: spacing.md, paddingBottom: spacing.lg },
});
