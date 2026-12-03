import { newId, readCollection, writeCollection } from '@/services/local-db';
import type { Budget } from '../types';

const KEY = 'budgets';

export function listBudgets(): Promise<Budget[]> {
  return readCollection<Budget>(KEY);
}

/** Cria ou atualiza o orçamento da categoria (um por categoria). */
export async function setBudget(categoryId: string, limitCents: number): Promise<void> {
  const items = await listBudgets();
  const existing = items.find((item) => item.categoryId === categoryId);
  if (existing) {
    await writeCollection(
      KEY,
      items.map((item) => (item.id === existing.id ? { ...item, limitCents } : item)),
    );
    return;
  }
  await writeCollection(KEY, [...items, { id: newId(), categoryId, limitCents }]);
}

export async function removeBudget(id: string): Promise<void> {
  const items = await listBudgets();
  await writeCollection(
    KEY,
    items.filter((item) => item.id !== id),
  );
}
