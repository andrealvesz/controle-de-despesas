import { readCollection, writeCollection } from '@/services/local-db';
import type { DeleteScope, Transaction } from '../types';

const KEY = 'transactions';

export function listTransactions(): Promise<Transaction[]> {
  return readCollection<Transaction>(KEY);
}

export async function createTransactions(newItems: Transaction[]): Promise<void> {
  const items = await listTransactions();
  await writeCollection(KEY, [...items, ...newItems]);
}

export async function updateTransaction(transaction: Transaction): Promise<void> {
  const items = await listTransactions();
  await writeCollection(
    KEY,
    items.map((item) => (item.id === transaction.id ? transaction : item)),
  );
}

const groupOf = (t: Transaction) => t.installment?.groupId ?? t.recurrenceId;

/** Remove um lançamento ou ele e os seguintes da mesma série (parcelas / conta fixa). */
export async function deleteTransaction(id: string, scope: DeleteScope = 'one'): Promise<void> {
  const items = await listTransactions();
  const target = items.find((item) => item.id === id);
  if (!target) return;
  const group = groupOf(target);
  await writeCollection(
    KEY,
    items.filter((item) => {
      if (item.id === id) return false;
      if (scope === 'following' && group && groupOf(item) === group && item.date >= target.date) {
        return false;
      }
      return true;
    }),
  );
}
