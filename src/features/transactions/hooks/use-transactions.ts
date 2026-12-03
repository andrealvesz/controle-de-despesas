import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useMemo } from 'react';
import { monthKeyOf } from '@/shared/utils/date';
import {
  createTransactions,
  deleteTransaction,
  listTransactions,
  updateTransaction,
} from '../services/transactions-service';
import type { DeleteScope, NewTransactionInput, Transaction } from '../types';
import { buildTransactions } from '../utils/build-transactions';

export const transactionsKey = ['transactions'] as const;

export function useTransactions() {
  return useQuery({ queryKey: transactionsKey, queryFn: listTransactions });
}

/** Lançamentos do mês, mais recentes primeiro. */
export function useMonthTransactions(monthKey: string) {
  const query = useTransactions();
  const data = useMemo(
    () =>
      (query.data ?? [])
        .filter((t) => monthKeyOf(t.date) === monthKey)
        .sort((a, b) => (a.date < b.date ? 1 : a.date > b.date ? -1 : 0)),
    [query.data, monthKey],
  );
  return { ...query, data };
}

export function useCreateTransaction() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (input: NewTransactionInput) => createTransactions(buildTransactions(input)),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: transactionsKey }),
  });
}

export function useUpdateTransaction() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (transaction: Transaction) => updateTransaction(transaction),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: transactionsKey }),
  });
}

export function useDeleteTransaction() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, scope = 'one' }: { id: string; scope?: DeleteScope }) =>
      deleteTransaction(id, scope),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: transactionsKey }),
  });
}

/** Marca um lançamento como pago/recebido (ou desfaz). */
export function useTogglePaid() {
  const update = useUpdateTransaction();
  return (transaction: Transaction) => update.mutate({ ...transaction, paid: !transaction.paid });
}
