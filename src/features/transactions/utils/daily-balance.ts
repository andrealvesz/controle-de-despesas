import type { Account } from '@/features/accounts';
import { lastDayOfMonth, type ISODate } from '@/shared/utils/date';
import type { Transaction } from '../types';
import { accountBalanceCents, pendingCashTransactions } from './balances';
import { openInvoices } from './invoice';

export type DailyBalance = {
  date: ISODate;
  balanceCents: number;
  kind: 'past' | 'today' | 'future';
};

/**
 * Saldo das contas (sem cartões) em cada dia do mês, ancorado no saldo atual:
 * - hoje é o saldo atual (que já inclui lançamentos pagos com data futura);
 * - o passado é reconstruído para trás pela data dos lançamentos (não há data de pagamento),
 *   então um pago com data futura só aparece a partir de hoje;
 * - o futuro soma as pendências até o dia, inclusive as atrasadas, e desconta as faturas de
 *   cartão em aberto no vencimento, como `forecastCents`.
 */
export function dailyBalances(
  transactions: Transaction[],
  accounts: Account[],
  monthKey: string,
  today: ISODate,
): DailyBalance[] {
  const cash = accounts.filter((a) => a.type !== 'credit_card');
  const cashIds = new Set(cash.map((a) => a.id));
  const current = cash.reduce((total, a) => total + accountBalanceCents(a, transactions), 0);

  const paidEffect = (t: Transaction) => {
    const from = cashIds.has(t.accountId) ? t.amountCents : 0;
    if (t.type === 'income') return from;
    if (t.type === 'expense') return -from;
    return (t.toAccountId && cashIds.has(t.toAccountId) ? t.amountCents : 0) - from;
  };
  const paid = transactions.filter((t) => t.paid);
  const pending = pendingCashTransactions(transactions, accounts);
  const invoices = openInvoices(accounts, transactions);

  const days = Number(lastDayOfMonth(monthKey).slice(8, 10));
  return Array.from({ length: days }, (_, index) => {
    const date = `${monthKey}-${String(index + 1).padStart(2, '0')}`;
    if (date === today) return { date, balanceCents: current, kind: 'today' };
    if (date < today) {
      const after = paid.reduce((total, t) => (t.date > date ? total + paidEffect(t) : total), 0);
      return { date, balanceCents: current - after, kind: 'past' };
    }
    const upcoming = pending.reduce(
      (total, t) =>
        t.date <= date ? total + (t.type === 'income' ? t.amountCents : -t.amountCents) : total,
      0,
    );
    const invoicesDue = invoices.reduce(
      (total, invoice) => (invoice.dueDate <= date ? total + invoice.amountCents : total),
      0,
    );
    return { date, balanceCents: current + upcoming - invoicesDue, kind: 'future' };
  });
}
