import type { Account } from '@/features/accounts';
import type { Transaction } from '../types';
import { dailyBalances } from './daily-balance';
import { summarizeMonth } from './summary';

const account = (id: string, type: Account['type'], initialBalanceCents = 0): Account => ({
  id,
  name: id,
  type,
  initialBalanceCents,
  color: '#000',
});
const accounts = [
  account('bank', 'checking', 100_000),
  account('wallet', 'wallet'),
  account('card', 'credit_card'),
];

let n = 0;
const tx = (date: string, amountCents: number, extra: Partial<Transaction> = {}): Transaction => ({
  id: `t${++n}`,
  description: 'x',
  amountCents,
  type: 'expense',
  date,
  accountId: 'bank',
  tags: [],
  paid: true,
  ...extra,
});

const transactions = [
  tx('2026-11-20', 5_000),
  tx('2026-12-03', 10_000),
  tx('2026-12-04', 2_000, { type: 'transfer', toAccountId: 'wallet' }),
  tx('2026-12-05', 3_000, { type: 'transfer', toAccountId: 'card' }),
  tx('2026-12-06', 99_000, { accountId: 'card' }),
  tx('2026-12-20', 1_000), // pago com data futura
  tx('2026-12-01', 4_000, { paid: false }), // atrasado
  tx('2026-12-15', 7_000, { paid: false }),
  tx('2027-01-10', 6_000, { paid: false }),
];

const TODAY = '2026-12-07';
const month = (key: string, today = TODAY) => dailyBalances(transactions, accounts, key, today);
const on = (key: string, day: number, today = TODAY) => month(key, today)[day - 1].balanceCents;
const summary = (key: string) => summarizeMonth(transactions, accounts, key, TODAY);

test('hoje é igual ao saldo atual, mesmo com pago em data futura', () => {
  expect(on('2026-12', 7)).toBe(summary('2026-12').balanceCents);
  expect(month('2026-12')[6].kind).toBe('today');
});

test('o passado desfaz só o que mexeu no saldo depois do dia', () => {
  const current = summary('2026-12').balanceCents;
  const notYet = 1_000; // pago com data futura: ainda não existia no passado
  expect(on('2026-12', 4)).toBe(current + notYet + 3_000); // pagamento de fatura no dia 5
  expect(on('2026-12', 2)).toBe(current + notYet + 3_000 + 10_000); // transferência interna não conta
});

test('o fim de cada mês futuro é igual à previsão, com atrasados a partir de amanhã', () => {
  expect(on('2026-12', 8)).toBe(on('2026-12', 7) - 4_000);
  expect(on('2026-12', 31)).toBe(summary('2026-12').forecastCents);
  expect(on('2027-01', 31)).toBe(summary('2027-01').forecastCents);
});

test('a fatura em aberto sai no dia do vencimento', () => {
  // Cartão sem dias definidos: fecha e vence dia 28; faltam 99.000 - 3.000 já pagos.
  expect(on('2027-01', 28)).toBe(on('2027-01', 27) - 96_000);
});

test('mês passado é todo realizado', () => {
  const november = month('2026-11');
  expect(november.every((d) => d.kind === 'past')).toBe(true);
  expect(november).toHaveLength(30);
  expect(november[29].balanceCents).toBe(100_000 - 5_000);
});

test('no último dia do mês a barra é o saldo atual', () => {
  expect(on('2026-12', 31, '2026-12-31')).toBe(summary('2026-12').balanceCents);
});

test('sem contas, todos os dias ficam zerados', () => {
  expect(dailyBalances([], [], '2026-12', TODAY).every((d) => d.balanceCents === 0)).toBe(true);
});
