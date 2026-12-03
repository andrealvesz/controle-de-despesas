import type { Account } from '@/features/accounts';
import { addDays, addMonthsToKey, monthKeyOf, type ISODate } from '@/shared/utils/date';
import type { Invoice, Transaction } from '../types';

const pad = (n: number) => String(n).padStart(2, '0');
const clampDay = (day: number) => Math.min(Math.max(day, 1), 28);

/**
 * Fatura do mês `monthKey` (o mês em que ela fecha): compras do dia seguinte ao fechamento
 * anterior até o dia de fechamento. O vencimento cai no mesmo mês se o dia de vencimento
 * for maior que o de fechamento; senão, no mês seguinte.
 */
export function invoiceForMonth(
  card: Account,
  transactions: Transaction[],
  monthKey: string,
): Invoice {
  const closing = clampDay(card.closingDay ?? 28);
  const due = clampDay(card.dueDay ?? closing);
  const end = `${monthKey}-${pad(closing)}`;
  const start = addDays(`${addMonthsToKey(monthKey, -1)}-${pad(closing)}`, 1);
  const dueKey = due > closing ? monthKey : addMonthsToKey(monthKey, 1);

  const items = transactions
    .filter(
      (t) => t.accountId === card.id && t.type === 'expense' && t.date >= start && t.date <= end,
    )
    .sort((a, b) => (a.date < b.date ? 1 : -1));

  return {
    monthKey,
    start,
    end,
    dueDate: `${dueKey}-${pad(due)}`,
    totalCents: items.reduce((total, t) => total + t.amountCents, 0),
    transactions: items,
  };
}

/** Mês da fatura que está aberta hoje (compras depois do fechamento vão para a próxima). */
export function currentInvoiceMonthKey(card: Account, today: ISODate): string {
  const closing = clampDay(card.closingDay ?? 28);
  const key = monthKeyOf(today);
  return Number(today.slice(8, 10)) > closing ? addMonthsToKey(key, 1) : key;
}
