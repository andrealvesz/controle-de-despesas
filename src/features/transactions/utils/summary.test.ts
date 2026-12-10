import type { Account } from '@/features/accounts';
import type { Transaction } from '../types';
import { accountBalanceCents, availableLimitCents } from './balances';
import { categoryTotals, summarizeMonth } from './summary';

const bank: Account = {
  id: 'bank',
  name: 'Banco',
  type: 'checking',
  initialBalanceCents: 100_000,
  color: '#000',
};
const card: Account = {
  id: 'card',
  name: 'Cartão',
  type: 'credit_card',
  initialBalanceCents: 0,
  color: '#000',
  closingDay: 10,
  dueDay: 17,
  limitCents: 500_000,
};

let n = 0;
const tx = (partial: Partial<Transaction>): Transaction => ({
  id: `t${++n}`,
  description: 'x',
  amountCents: 0,
  type: 'expense',
  date: '2026-12-05',
  accountId: 'bank',
  tags: [],
  paid: true,
  ...partial,
});

describe('balances', () => {
  it('soma pagos e ignora pendentes', () => {
    const txs = [
      tx({ type: 'income', amountCents: 50_000 }),
      tx({ type: 'expense', amountCents: 20_000 }),
      tx({ type: 'expense', amountCents: 99_999, paid: false }),
    ];
    expect(accountBalanceCents(bank, txs)).toBe(130_000);
  });

  it('cartão fica negativo e o pagamento da fatura reduz o em aberto', () => {
    const txs = [
      tx({ accountId: 'card', amountCents: 30_000 }),
      tx({ type: 'transfer', accountId: 'bank', toAccountId: 'card', amountCents: 10_000 }),
    ];
    expect(accountBalanceCents(card, txs)).toBe(-20_000);
    expect(accountBalanceCents(bank, txs)).toBe(90_000);
    expect(availableLimitCents(card, txs)).toBe(480_000);
  });
});

describe('summarizeMonth', () => {
  const txs = [
    tx({ type: 'income', amountCents: 400_000, date: '2026-12-01' }),
    tx({ type: 'expense', amountCents: 100_000, date: '2026-12-02' }),
    tx({ type: 'expense', amountCents: 60_000, date: '2026-12-03', paid: false }), // atrasada
    tx({ type: 'expense', amountCents: 40_000, date: '2026-12-20', paid: false }), // a vencer
    tx({ type: 'income', amountCents: 10_000, date: '2026-12-25', paid: false }),
    tx({
      type: 'expense',
      amountCents: 25_000,
      date: '2026-12-04',
      accountId: 'card',
      categoryId: 'c1',
    }),
  ];

  it('calcula totais, previsão e atrasos', () => {
    const s = summarizeMonth(txs, [bank, card], '2026-12', '2026-12-10');
    expect(s.incomeCents).toBe(410_000);
    expect(s.expenseCents).toBe(225_000);
    expect(s.paidExpenseCents).toBe(125_000);
    expect(s.balanceCents).toBe(100_000 + 400_000 - 100_000);
    // a compra no cartão sai da conta quando a fatura vence, dia 17
    expect(s.forecastCents).toBe(400_000 + 10_000 - 60_000 - 40_000 - 25_000);
    expect(s.overdueCount).toBe(1);
    expect(s.overdueExpenseCents).toBe(60_000);
  });

  it('health score é null sem movimentação e 0 sem receitas', () => {
    expect(summarizeMonth([], [bank], '2026-12', '2026-12-10').healthScore).toBeNull();
    const onlyExpense = [tx({ amountCents: 1_000 })];
    expect(summarizeMonth(onlyExpense, [bank], '2026-12', '2026-12-10').healthScore).toBe(0);
  });

  it('agrupa por categoria e ordena do maior para o menor', () => {
    const totals = categoryTotals(
      [
        tx({ categoryId: 'a', amountCents: 10 }),
        tx({ categoryId: 'b', amountCents: 30 }),
        tx({ categoryId: 'a', amountCents: 25 }),
        tx({ amountCents: 5 }),
      ],
      '2026-12',
      'expense',
    );
    expect(totals).toEqual(
      [
        { categoryId: 'b', totalCents: 30 },
        { categoryId: 'a', totalCents: 35 },
        { categoryId: null, totalCents: 5 },
      ].sort((x, y) => y.totalCents - x.totalCents),
    );
  });
});
