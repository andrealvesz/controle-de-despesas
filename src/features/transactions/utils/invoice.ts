import type { Account } from '@/features/accounts';
import { addDays, addMonthsToKey, monthKeyOf, type ISODate } from '@/shared/utils/date';
import type { Invoice, Transaction } from '../types';

const pad = (n: number) => String(n).padStart(2, '0');
const clampDay = (day: number) => Math.min(Math.max(day, 1), 28);

const sum = (items: Transaction[]) => items.reduce((total, t) => total + t.amountCents, 0);

const purchasesOf = (card: Account, transactions: Transaction[]) =>
  transactions.filter((t) => t.type === 'expense' && t.accountId === card.id);

/** Tudo o que já abateu a dívida do cartão: pagamentos (transferências) e estornos. */
const creditOf = (card: Account, transactions: Transaction[]) =>
  sum(
    transactions.filter(
      (t) =>
        (t.type === 'transfer' && t.toAccountId === card.id) ||
        (t.type === 'income' && t.accountId === card.id),
    ),
  );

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

  const upToEnd = purchasesOf(card, transactions).filter((t) => t.date <= end);
  const items = upToEnd.filter((t) => t.date >= start).sort((a, b) => (a.date < b.date ? 1 : -1));

  return {
    monthKey,
    start,
    end,
    dueDate: `${dueKey}-${pad(due)}`,
    totalCents: sum(items),
    outstandingCents: Math.max(0, sum(upToEnd) - creditOf(card, transactions)),
    transactions: items,
  };
}

/** Mês da fatura que está aberta hoje (compras depois do fechamento vão para a próxima). */
export function currentInvoiceMonthKey(card: Account, today: ISODate): string {
  const closing = clampDay(card.closingDay ?? 28);
  const key = monthKeyOf(today);
  return Number(today.slice(8, 10)) > closing ? addMonthsToKey(key, 1) : key;
}

/**
 * Fatura que a tela abre: a mais antiga ainda não paga e, estando tudo pago, a que recebe
 * compras hoje. Pagamentos (transferências para o cartão) e estornos quitam primeiro as
 * compras mais antigas.
 */
export function invoiceMonthToShow(
  card: Account,
  transactions: Transaction[],
  today: ISODate,
): string {
  const current = currentInvoiceMonthKey(card, today);
  let credit = creditOf(card, transactions);
  const firstUnpaid = purchasesOf(card, transactions)
    .sort((a, b) => a.date.localeCompare(b.date))
    .find((purchase) => (credit -= purchase.amountCents) < 0);

  if (!firstUnpaid) return current;
  const month = currentInvoiceMonthKey(card, firstUnpaid.date);
  return month < current ? month : current;
}
