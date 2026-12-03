import type { Account } from '@/features/accounts';
import type { Transaction } from '../types';
import { currentInvoiceMonthKey, invoiceForMonth } from './invoice';

const card: Account = {
  id: 'card',
  name: 'Cartão',
  type: 'credit_card',
  initialBalanceCents: 0,
  color: '#000',
  closingDay: 10,
  dueDay: 17,
};

const purchase = (id: string, date: string, amountCents: number): Transaction => ({
  id,
  description: id,
  amountCents,
  type: 'expense',
  date,
  accountId: 'card',
  tags: [],
  paid: true,
});

describe('invoiceForMonth', () => {
  const txs = [
    purchase('antes', '2026-11-10', 1_000), // fecha na fatura de novembro
    purchase('inicio', '2026-11-11', 2_000), // primeira compra da fatura de dezembro
    purchase('meio', '2026-12-01', 3_000),
    purchase('fim', '2026-12-10', 4_000),
    purchase('depois', '2026-12-11', 5_000), // vai para janeiro
  ];

  it('inclui compras entre o fechamento anterior (exclusive) e o atual (inclusive)', () => {
    const invoice = invoiceForMonth(card, txs, '2026-12');
    expect(invoice.start).toBe('2026-11-11');
    expect(invoice.end).toBe('2026-12-10');
    expect(invoice.transactions.map((t) => t.id)).toEqual(['fim', 'meio', 'inicio']);
    expect(invoice.totalCents).toBe(9_000);
  });

  it('vence no mesmo mês quando o vencimento é depois do fechamento', () => {
    expect(invoiceForMonth(card, txs, '2026-12').dueDate).toBe('2026-12-17');
  });

  it('vence no mês seguinte quando o vencimento é antes do fechamento', () => {
    const early = { ...card, closingDay: 25, dueDay: 5 };
    expect(invoiceForMonth(early, txs, '2026-12').dueDate).toBe('2027-01-05');
  });
});

describe('currentInvoiceMonthKey', () => {
  it('compra após o fechamento cai na fatura do mês seguinte', () => {
    expect(currentInvoiceMonthKey(card, '2026-12-10')).toBe('2026-12');
    expect(currentInvoiceMonthKey(card, '2026-12-11')).toBe('2027-01');
  });
});
