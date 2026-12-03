import AsyncStorage from '@react-native-async-storage/async-storage';
import type { Transaction } from '../types';
import {
  createTransactions,
  deleteTransaction,
  listTransactions,
  updateTransaction,
} from './transactions-service';

const make = (id: string, date: string, extra: Partial<Transaction> = {}): Transaction => ({
  id,
  description: id,
  amountCents: 100,
  type: 'expense',
  date,
  accountId: 'a1',
  tags: [],
  paid: false,
  ...extra,
});

beforeEach(async () => {
  await AsyncStorage.clear();
});

describe('transactions-service', () => {
  it('começa vazio, cria e atualiza', async () => {
    expect(await listTransactions()).toEqual([]);
    await createTransactions([make('t1', '2026-12-01'), make('t2', '2026-12-02')]);
    await updateTransaction(make('t1', '2026-12-01', { paid: true }));
    const items = await listTransactions();
    expect(items).toHaveLength(2);
    expect(items.find((t) => t.id === 't1')?.paid).toBe(true);
  });

  it('exclui apenas um lançamento por padrão', async () => {
    await createTransactions([make('t1', '2026-12-01'), make('t2', '2026-12-02')]);
    await deleteTransaction('t1');
    expect((await listTransactions()).map((t) => t.id)).toEqual(['t2']);
  });

  it('exclui este e os próximos de uma série, preservando os anteriores', async () => {
    const group = (n: number) => ({ installment: { groupId: 'g', number: n, total: 3 } });
    await createTransactions([
      make('p1', '2026-10-01', group(1)),
      make('p2', '2026-11-01', group(2)),
      make('p3', '2026-12-01', group(3)),
      make('outro', '2026-12-01'),
    ]);
    await deleteTransaction('p2', 'following');
    expect((await listTransactions()).map((t) => t.id)).toEqual(['p1', 'outro']);
  });
});
