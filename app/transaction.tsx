import { Stack, useLocalSearchParams, useRouter } from 'expo-router';
import { Alert, ScrollView, StyleSheet, View } from 'react-native';
import { useAccounts } from '@/features/accounts';
import {
  TransactionForm,
  useCreateTransaction,
  useDeleteTransaction,
  useTransactions,
  useUpdateTransaction,
  type NewTransactionInput,
} from '@/features/transactions';
import { Button } from '@/shared/components';
import { spacing } from '@/shared/theme';

export default function TransactionScreen() {
  const router = useRouter();
  // `payCard` e `amount` chegam do botão "Pagar fatura".
  const { id, payCard, amount } = useLocalSearchParams<{
    id?: string;
    payCard?: string;
    amount?: string;
  }>();
  const { data: accounts = [] } = useAccounts();
  const card = accounts.find((a) => a.id === payCard);
  const checking = accounts.filter((a) => a.type === 'checking');
  const { data: transactions = [] } = useTransactions();
  const existing = id ? transactions.find((t) => t.id === id) : undefined;

  const create = useCreateTransaction();
  const update = useUpdateTransaction();
  const remove = useDeleteTransaction();

  const submit = (input: NewTransactionInput) => {
    if (existing) {
      update.mutate(
        {
          ...existing,
          description: input.description,
          amountCents: input.amountCents,
          type: input.type,
          date: input.date,
          accountId: input.accountId,
          toAccountId: input.toAccountId,
          categoryId: input.categoryId,
          tags: input.tags,
          paid: input.paid,
        },
        { onSuccess: () => router.back() },
      );
      return;
    }
    create.mutate(input, { onSuccess: () => router.back() });
  };

  const confirmDelete = () => {
    if (!existing) return;
    const inSeries = !!(existing.installment || existing.recurrenceId);
    const done = { onSuccess: () => router.back() };
    Alert.alert('Excluir lançamento', 'Esta ação não pode ser desfeita.', [
      { text: 'Cancelar', style: 'cancel' },
      {
        text: 'Só este',
        style: 'destructive',
        onPress: () => remove.mutate({ id: existing.id, scope: 'one' }, done),
      },
      ...(inSeries
        ? [
            {
              text: 'Este e os próximos',
              style: 'destructive' as const,
              onPress: () => remove.mutate({ id: existing.id, scope: 'following' }, done),
            },
          ]
        : []),
    ]);
  };

  return (
    <ScrollView keyboardShouldPersistTaps="handled">
      <Stack.Screen
        options={{
          title: existing ? 'Editar lançamento' : card ? 'Pagar fatura' : 'Novo lançamento',
        }}
      />
      <TransactionForm
        // Remonta o formulário quando os dados carregam, para preencher os campos.
        key={existing?.id ?? card?.id ?? 'new'}
        initial={existing}
        defaults={
          card
            ? {
                type: 'transfer',
                amountCents: Number(amount) || undefined,
                description: `Pagamento ${card.name}`,
                // Só escolhe a origem quando não há dúvida.
                accountId: checking.length === 1 ? checking[0].id : undefined,
                toAccountId: card.id,
              }
            : undefined
        }
        submitting={create.isPending || update.isPending}
        onSubmit={submit}
      />
      {existing ? (
        <View style={styles.footer}>
          <Button title="Excluir" variant="danger" onPress={confirmDelete} />
        </View>
      ) : null}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  footer: { paddingHorizontal: spacing.md, paddingBottom: spacing.lg },
});
