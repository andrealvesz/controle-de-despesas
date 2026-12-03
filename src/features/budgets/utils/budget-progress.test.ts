import type { Transaction } from '@/features/transactions';
import { computeBudgetProgress } from './budget-progress';

const tx = (
  categoryId: string,
  amountCents: number,
  type: Transaction['type'] = 'expense',
): Transaction => ({
  id: `${categoryId}${amountCents}`,
  description: 'x',
  amountCents,
  type,
  date: '2026-12-05',
  accountId: 'a',
  categoryId,
  tags: [],
  paid: true,
});

describe('computeBudgetProgress', () => {
  const budgets = [
    { id: 'b1', categoryId: 'food', limitCents: 50_000 },
    { id: 'b2', categoryId: 'fun', limitCents: 10_000 },
  ];

  it('calcula gasto, restante e proporção por categoria', () => {
    const [food, fun] = computeBudgetProgress(budgets, [
      tx('food', 20_000),
      tx('food', 10_000),
      tx('food', 99_999, 'income'), // receitas não contam
      tx('fun', 12_000),
    ]);
    expect(food).toMatchObject({ spentCents: 30_000, remainingCents: 20_000, ratio: 0.6 });
    expect(fun.remainingCents).toBe(-2_000);
    expect(fun.ratio).toBeCloseTo(1.2);
  });
});
