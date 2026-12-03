import type { Transaction } from '@/features/transactions';
import type { Budget, BudgetProgress } from '../types';

/** Gasto do mês por categoria versus limite (considera despesas, inclusive de cartão). */
export function computeBudgetProgress(
  budgets: Budget[],
  monthTransactions: Transaction[],
): BudgetProgress[] {
  return budgets.map((budget) => {
    const spentCents = monthTransactions
      .filter((t) => t.type === 'expense' && t.categoryId === budget.categoryId)
      .reduce((total, t) => total + t.amountCents, 0);
    return {
      budget,
      spentCents,
      remainingCents: budget.limitCents - spentCents,
      ratio: budget.limitCents > 0 ? spentCents / budget.limitCents : 0,
    };
  });
}
