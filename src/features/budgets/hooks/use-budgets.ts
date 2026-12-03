import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useMemo } from 'react';
import { useMonthTransactions } from '@/features/transactions';
import { listBudgets, removeBudget, setBudget } from '../services/budgets-service';
import { computeBudgetProgress } from '../utils/budget-progress';

export const budgetsKey = ['budgets'] as const;

export function useBudgets() {
  return useQuery({ queryKey: budgetsKey, queryFn: listBudgets });
}

export function useSetBudget() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ categoryId, limitCents }: { categoryId: string; limitCents: number }) =>
      setBudget(categoryId, limitCents),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: budgetsKey }),
  });
}

export function useRemoveBudget() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: removeBudget,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: budgetsKey }),
  });
}

export function useBudgetProgress(monthKey: string) {
  const { data: budgets = [] } = useBudgets();
  const { data: transactions } = useMonthTransactions(monthKey);
  return useMemo(() => computeBudgetProgress(budgets, transactions), [budgets, transactions]);
}
