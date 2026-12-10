import type { Account } from '@/features/accounts';
import type { Transaction } from '../types';
import { dueTransactions } from './due';

const accounts: Account[] = [
  { id: 'bank', name: 'Banco', type: 'checking', initialBalanceCents: 0, color: '#000' },
  { id: 'card', name: 'Cartão', type: 'credit_card', initialBalanceCents: 0, color: '#000' },
];

const tx = (id: string, date: string, extra: Partial<Transaction> = {}): Transaction => ({
  id,
  description: id,
  amountCents: 100,
  type: 'expense',
  date,
  accountId: 'bank',
  tags: [],
  paid: false,
  ...extra,
});

const transactions = [
  tx('later', '2026-12-20'),
  tx('today', '2026-12-07'),
  tx('late', '2026-11-10'),
  tx('january', '2027-01-05'),
  tx('paid', '2026-12-09', { paid: true }),
  tx('card', '2026-12-09', { accountId: 'card' }),
  tx('transfer', '2026-12-09', { type: 'transfer' }),
];

const ids = (month: string) => {
  const due = dueTransactions(transactions, accounts, month, '2026-12-07');
  return [due.overdue.map((t) => t.id), due.upcoming.map((t) => t.id)];
};

test('separa atrasados dos próximos, em ordem de data', () => {
  expect(ids('2026-12')).toEqual([['late'], ['today', 'later']]);
});

test('mês futuro lista só o próprio mês, mantendo os atrasados', () => {
  expect(ids('2027-01')).toEqual([['late'], ['january']]);
});

test('mês passado mostra o que venceu até o fim dele', () => {
  expect(ids('2026-11')).toEqual([['late'], []]);
  expect(ids('2026-10')).toEqual([[], []]);
});
