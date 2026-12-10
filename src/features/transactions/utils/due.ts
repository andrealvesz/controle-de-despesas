import type { Account } from '@/features/accounts';
import { lastDayOfMonth, monthKeyOf, type ISODate } from '@/shared/utils/date';
import type { OpenInvoice, Transaction } from '../types';
import { pendingCashTransactions } from './balances';
import { openInvoices } from './invoice';

/**
 * Pendências para o Resumo, mais antigas primeiro:
 * - `overdue`: vencidas até o fim do mês escolhido (mesma regra do saldo previsto);
 * - `upcoming`: de hoje em diante, dentro do mês escolhido.
 */
export function dueTransactions(
  transactions: Transaction[],
  accounts: Account[],
  monthKey: string,
  today: ISODate,
): { overdue: Transaction[]; upcoming: Transaction[] } {
  const end = lastDayOfMonth(monthKey);
  const pending = pendingCashTransactions(transactions, accounts)
    .filter((t) => t.date <= end)
    .sort((a, b) => a.date.localeCompare(b.date));
  return {
    overdue: pending.filter((t) => t.date < today),
    upcoming: pending.filter((t) => t.date >= today && monthKeyOf(t.date) === monthKey),
  };
}

/** Faturas em aberto, pela data de vencimento, com os mesmos recortes das pendências. */
export function dueInvoices(
  transactions: Transaction[],
  accounts: Account[],
  monthKey: string,
  today: ISODate,
): { overdue: OpenInvoice[]; upcoming: OpenInvoice[] } {
  const end = lastDayOfMonth(monthKey);
  const open = openInvoices(accounts, transactions)
    .filter((invoice) => invoice.dueDate <= end)
    .sort((a, b) => a.dueDate.localeCompare(b.dueDate));
  return {
    overdue: open.filter((invoice) => invoice.dueDate < today),
    upcoming: open.filter(
      (invoice) => invoice.dueDate >= today && monthKeyOf(invoice.dueDate) === monthKey,
    ),
  };
}
