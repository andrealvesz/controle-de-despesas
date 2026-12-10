import { useMemo } from 'react';
import { useAccounts } from '@/features/accounts';
import { useCategories } from '@/features/categories';
import { addMonthsToKey, todayISO } from '@/shared/utils/date';
import type { TransactionType } from '../types';
import { accountBalanceCents, availableLimitCents } from '../utils/balances';
import { buildCsv } from '../utils/csv';
import { dailyBalances } from '../utils/daily-balance';
import { dueInvoices, dueTransactions } from '../utils/due';
import { invoiceForMonth, invoiceMonthToShow } from '../utils/invoice';
import { categoryTotals, monthlyTotals, summarizeMonth } from '../utils/summary';
import { useTransactions } from './use-transactions';

export function useMonthSummary(monthKey: string) {
  const { data: transactions = [] } = useTransactions();
  const { data: accounts = [] } = useAccounts();
  return useMemo(
    () => summarizeMonth(transactions, accounts, monthKey, todayISO()),
    [transactions, accounts, monthKey],
  );
}

/** Saldo dia a dia no mês (realizado até hoje, previsto depois). */
export function useDailyBalances(monthKey: string) {
  const { data: transactions = [] } = useTransactions();
  const { data: accounts = [] } = useAccounts();
  return useMemo(
    () => dailyBalances(transactions, accounts, monthKey, todayISO()),
    [transactions, accounts, monthKey],
  );
}

/** Atrasados e próximos vencimentos do mês escolhido. */
export function useDueTransactions(monthKey: string) {
  const { data: transactions = [] } = useTransactions();
  const { data: accounts = [] } = useAccounts();
  return useMemo(
    () => dueTransactions(transactions, accounts, monthKey, todayISO()),
    [transactions, accounts, monthKey],
  );
}

/** Faturas vencidas e a vencer no mês escolhido. */
export function useDueInvoices(monthKey: string) {
  const { data: transactions = [] } = useTransactions();
  const { data: accounts = [] } = useAccounts();
  return useMemo(
    () => dueInvoices(transactions, accounts, monthKey, todayISO()),
    [transactions, accounts, monthKey],
  );
}

/** Saldo de cada conta (negativo = valor em aberto, no caso de cartões). */
export function useAccountBalances() {
  const { data: transactions = [] } = useTransactions();
  const { data: accounts = [] } = useAccounts();
  return useMemo(
    () =>
      accounts.map((account) => ({
        account,
        balanceCents: accountBalanceCents(account, transactions),
        availableLimitCents:
          account.type === 'credit_card' ? availableLimitCents(account, transactions) : undefined,
      })),
    [transactions, accounts],
  );
}

export function useInvoice(cardId: string | undefined, monthKey: string) {
  const { data: transactions = [] } = useTransactions();
  const { data: accounts = [] } = useAccounts();
  const card = accounts.find((a) => a.id === cardId);
  return useMemo(
    () => (card ? invoiceForMonth(card, transactions, monthKey) : undefined),
    [card, transactions, monthKey],
  );
}

/** Mês da fatura que a tela abre: a mais antiga em aberto, ou a atual. */
export function useDefaultInvoiceMonth(cardId: string | undefined): string | undefined {
  const { data: transactions = [] } = useTransactions();
  const { data: accounts = [] } = useAccounts();
  const card = accounts.find((a) => a.id === cardId);
  return card ? invoiceMonthToShow(card, transactions, todayISO()) : undefined;
}

export function useCategoryReport(monthKey: string, type: Exclude<TransactionType, 'transfer'>) {
  const { data: transactions = [] } = useTransactions();
  const { data: categories = [] } = useCategories();
  return useMemo(() => {
    const totals = categoryTotals(transactions, monthKey, type);
    const max = totals[0]?.totalCents ?? 0;
    return totals.map((item) => {
      const category = categories.find((c) => c.id === item.categoryId);
      return {
        categoryId: item.categoryId,
        label: category?.name ?? 'Sem categoria',
        icon: category?.icon ?? '❔',
        totalCents: item.totalCents,
        ratio: max > 0 ? item.totalCents / max : 0,
      };
    });
  }, [transactions, categories, monthKey, type]);
}

/** Receitas x despesas dos últimos `count` meses até `monthKey`. */
export function useMonthlyEvolution(monthKey: string, count = 6) {
  const { data: transactions = [] } = useTransactions();
  return useMemo(() => {
    const keys = Array.from({ length: count }, (_, i) => addMonthsToKey(monthKey, i - (count - 1)));
    return monthlyTotals(transactions, keys);
  }, [transactions, monthKey, count]);
}

/** Retorna uma função que gera o CSV com todos os lançamentos. */
export function useCsvBuilder() {
  const { data: transactions = [] } = useTransactions();
  const { data: accounts = [] } = useAccounts();
  const { data: categories = [] } = useCategories();
  return () => buildCsv(transactions, accounts, categories);
}
