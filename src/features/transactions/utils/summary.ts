import type { Account } from '@/features/accounts';
import { lastDayOfMonth, monthKeyOf, type ISODate } from '@/shared/utils/date';
import type { CategoryTotal, MonthSummary, Transaction, TransactionType } from '../types';
import { accountBalanceCents, pendingCashTransactions } from './balances';
import { openInvoices } from './invoice';

const sum = (items: Transaction[]) => items.reduce((total, t) => total + t.amountCents, 0);

function healthScore(income: number, expense: number): number | null {
  if (income === 0 && expense === 0) return null;
  if (income === 0) return 0;
  const savingsRate = (income - expense) / income;
  return Math.max(0, Math.min(100, Math.round(50 + savingsRate * 100)));
}

export function summarizeMonth(
  transactions: Transaction[],
  accounts: Account[],
  monthKey: string,
  today: ISODate,
): MonthSummary {
  const inMonth = transactions.filter((t) => monthKeyOf(t.date) === monthKey);
  const incomes = inMonth.filter((t) => t.type === 'income');
  const expenses = inMonth.filter((t) => t.type === 'expense');

  const balanceCents = accounts
    .filter((a) => a.type !== 'credit_card')
    .reduce((total, a) => total + accountBalanceCents(a, transactions), 0);

  const endOfMonth = lastDayOfMonth(monthKey);
  const pending = pendingCashTransactions(transactions, accounts).filter(
    (t) => t.date <= endOfMonth,
  );
  const pendingIncome = sum(pending.filter((t) => t.type === 'income'));
  const pendingExpense = sum(pending.filter((t) => t.type === 'expense'));

  const invoicesDueCents = openInvoices(accounts, transactions)
    .filter((invoice) => invoice.dueDate <= endOfMonth)
    .reduce((total, invoice) => total + invoice.amountCents, 0);

  const overdue = pending.filter((t) => t.date < today);
  const overdueExpense = overdue.filter((t) => t.type === 'expense');
  const overdueIncome = overdue.filter((t) => t.type === 'income');

  const incomeCents = sum(incomes);
  const expenseCents = sum(expenses);

  return {
    incomeCents,
    expenseCents,
    paidIncomeCents: sum(incomes.filter((t) => t.paid)),
    paidExpenseCents: sum(expenses.filter((t) => t.paid)),
    balanceCents,
    forecastCents: balanceCents + pendingIncome - pendingExpense - invoicesDueCents,
    overdueCount: overdue.length,
    overdueExpenseCents: sum(overdueExpense),
    overdueIncomeCents: sum(overdueIncome),
    healthScore: healthScore(incomeCents, expenseCents),
  };
}

/** Totais por categoria no mês (maior primeiro). */
export function categoryTotals(
  transactions: Transaction[],
  monthKey: string,
  type: Exclude<TransactionType, 'transfer'>,
): CategoryTotal[] {
  const totals = new Map<string | null, number>();
  for (const t of transactions) {
    if (t.type !== type || monthKeyOf(t.date) !== monthKey) continue;
    const key = t.categoryId ?? null;
    totals.set(key, (totals.get(key) ?? 0) + t.amountCents);
  }
  return [...totals.entries()]
    .map(([categoryId, totalCents]) => ({ categoryId, totalCents }))
    .sort((a, b) => b.totalCents - a.totalCents);
}

/** Receitas e despesas por mês, para o gráfico de evolução. */
export function monthlyTotals(transactions: Transaction[], monthKeys: string[]) {
  return monthKeys.map((key) => {
    const inMonth = transactions.filter((t) => monthKeyOf(t.date) === key);
    return {
      monthKey: key,
      incomeCents: sum(inMonth.filter((t) => t.type === 'income')),
      expenseCents: sum(inMonth.filter((t) => t.type === 'expense')),
    };
  });
}
