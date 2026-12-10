import type { Account } from '@/features/accounts';
import type { Transaction } from '../types';
import {
  currentInvoiceMonthKey,
  invoiceForMonth,
  invoiceMonthToShow,
  openInvoices,
} from './invoice';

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

describe('invoiceMonthToShow', () => {
  // Fecha dia 10: em 15/12 a fatura de dezembro já fechou e a de janeiro recebe compras.
  const today = '2026-12-15';
  const december = purchase('dezembro', '2026-12-01', 3_000);
  const january = purchase('janeiro', '2026-12-12', 5_000);
  const payment = (amountCents: number): Transaction => ({
    ...purchase('pagamento', '2026-12-14', amountCents),
    type: 'transfer',
    accountId: 'bank',
    toAccountId: 'card',
  });
  const show = (...txs: Transaction[]) => invoiceMonthToShow(card, txs, today);

  it('mantém a fatura fechada enquanto ela não for paga', () => {
    expect(show(december, january)).toBe('2026-12');
  });

  it('passa para a seguinte depois do pagamento', () => {
    expect(show(december, january, payment(3_000))).toBe('2027-01');
  });

  it('um pagamento parcial não libera a seguinte', () => {
    expect(show(december, january, payment(2_999))).toBe('2026-12');
  });

  it('volta à mais antiga em aberto, já que o pagamento quita primeiro a mais velha', () => {
    const november = purchase('novembro', '2026-11-01', 1_000);
    expect(show(november, december, payment(1_000))).toBe('2026-12');
    expect(show(november, december, payment(500))).toBe('2026-11');
  });

  it('um estorno no cartão também abate a fatura', () => {
    const refund: Transaction = { ...purchase('estorno', '2026-12-05', 3_000), type: 'income' };
    expect(show(december, january, refund)).toBe('2027-01');
  });

  it('sem nada em aberto, ou só parcelas futuras, mostra a fatura atual', () => {
    expect(show()).toBe('2027-01');
    expect(show(purchase('parcela', '2027-03-01', 1_000))).toBe('2027-01');
  });
});

describe('quanto falta pagar', () => {
  const november = purchase('novembro', '2026-11-01', 1_000);
  const december = purchase('dezembro', '2026-12-01', 3_000);
  const payment: Transaction = {
    ...purchase('pagamento', '2026-12-14', 1_500),
    type: 'transfer',
    accountId: 'bank',
    toAccountId: 'card',
  };
  const owed = (monthKey: string, ...txs: Transaction[]) =>
    invoiceForMonth(card, txs, monthKey).outstandingCents;

  it('inclui o que ficou das faturas anteriores e desconta os pagamentos', () => {
    expect(owed('2026-12', november, december)).toBe(4_000);
    expect(owed('2026-12', november, december, payment)).toBe(2_500);
  });

  it('é zero quando a fatura já foi quitada', () => {
    expect(owed('2026-11', november, december, payment)).toBe(0);
  });
});

describe('openInvoices', () => {
  const owed = (dueDate: string, amountCents: number) => ({
    cardId: 'card',
    cardName: 'Cartão',
    dueDate,
    amountCents,
  });
  // Fecha dia 10, vence dia 17.
  const november = purchase('novembro', '2026-11-01', 1_000);
  const december = purchase('dezembro', '2026-12-01', 3_000);
  const january = purchase('janeiro', '2026-12-11', 5_000);
  const payment = (amountCents: number, paid = true): Transaction => ({
    ...purchase('pagamento', '2026-12-14', amountCents),
    type: 'transfer',
    accountId: 'bank',
    toAccountId: 'card',
    paid,
  });

  it('separa o que falta por vencimento, inclusive faturas futuras', () => {
    expect(openInvoices([card], [january, november, december])).toEqual([
      owed('2026-11-17', 1_000),
      owed('2026-12-17', 3_000),
      owed('2027-01-17', 5_000),
    ]);
  });

  it('o pagamento quita a mais antiga primeiro, mesmo que só em parte', () => {
    expect(openInvoices([card], [november, december, payment(1_500)])).toEqual([
      owed('2026-12-17', 2_500),
    ]);
    expect(openInvoices([card], [november, december, payment(4_000)])).toEqual([]);
  });

  it('um pagamento apenas agendado ainda não quita', () => {
    expect(openInvoices([card], [november, payment(1_000, false)])).toEqual([
      owed('2026-11-17', 1_000),
    ]);
  });
});
