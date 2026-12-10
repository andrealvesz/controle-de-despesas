import type { Account } from '@/features/accounts';
import { lastDayOfMonth, monthKeyOf, type ISODate } from '@/shared/utils/date';
import type { Transaction } from '../types';
import { pendingCashTransactions } from './balances';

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
