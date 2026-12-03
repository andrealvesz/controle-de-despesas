import type { NewTransactionInput } from '../types';
import { buildTransactions } from './build-transactions';

const base: NewTransactionInput = {
  description: 'Notebook',
  amountCents: 100_000,
  type: 'expense',
  date: '2026-01-31',
  accountId: 'a1',
  tags: [],
  paid: true,
  recurrence: 'none',
};

const counter = () => {
  let n = 0;
  return () => `id${++n}`;
};

describe('buildTransactions', () => {
  it('cria um único lançamento por padrão', () => {
    const result = buildTransactions(base, counter());
    expect(result).toHaveLength(1);
    expect(result[0]).toMatchObject({ amountCents: 100_000, paid: true, date: '2026-01-31' });
  });

  it('divide parcelas e põe o resto dos centavos na primeira', () => {
    const result = buildTransactions(
      { ...base, amountCents: 1_000, recurrence: 'installments', installments: 3 },
      counter(),
    );
    expect(result.map((t) => t.amountCents)).toEqual([334, 333, 333]);
    expect(result.reduce((s, t) => s + t.amountCents, 0)).toBe(1_000);
    expect(result.map((t) => t.installment?.number)).toEqual([1, 2, 3]);
    expect(new Set(result.map((t) => t.installment?.groupId)).size).toBe(1);
  });

  it('ajusta o dia ao último dia do mês nas parcelas e só a primeira nasce paga', () => {
    const result = buildTransactions(
      { ...base, recurrence: 'installments', installments: 3 },
      counter(),
    );
    expect(result.map((t) => t.date)).toEqual(['2026-01-31', '2026-02-28', '2026-03-31']);
    expect(result.map((t) => t.paid)).toEqual([true, false, false]);
  });

  it('gera 12 ocorrências para conta fixa mensal', () => {
    const result = buildTransactions(
      { ...base, recurrence: 'monthly', date: '2026-05-10' },
      counter(),
    );
    expect(result).toHaveLength(12);
    expect(result[11].date).toBe('2027-04-10');
    expect(new Set(result.map((t) => t.recurrenceId)).size).toBe(1);
  });

  it('transferência não leva categoria', () => {
    const [t] = buildTransactions(
      { ...base, type: 'transfer', toAccountId: 'a2', categoryId: 'cat' },
      counter(),
    );
    expect(t.categoryId).toBeUndefined();
    expect(t.toAccountId).toBe('a2');
  });
});
