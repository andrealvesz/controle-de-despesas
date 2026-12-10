import { readCollection, writeCollection } from '@/services/local-db';
import { parseImport, type ImportData } from '../utils/parse-import';

type Identified = { id: string };

async function onlyNew<T extends Identified>(key: string, items: T[]): Promise<T[]> {
  const existing = new Set((await readCollection<Identified>(key)).map((item) => item.id));
  return items.filter((item) => !existing.has(item.id));
}

async function append<T extends Identified>(key: string, items: T[]): Promise<void> {
  if (items.length === 0) return;
  await writeCollection<Identified>(key, [...(await readCollection<T>(key)), ...items]);
}

/** Lê o arquivo e devolve só o que ainda não está no aparelho, sem gravar nada. */
export async function prepareImport(text: string): Promise<ImportData> {
  const known = (await readCollection<Identified>('accounts')).map((a) => a.id);
  const data = parseImport(text, known);
  return {
    accounts: await onlyNew('accounts', data.accounts),
    transactions: await onlyNew('transactions', data.transactions),
  };
}

/** Acrescenta os registros. Nunca altera nem apaga o que já existe. */
export async function applyImport(data: ImportData): Promise<void> {
  await append('accounts', await onlyNew('accounts', data.accounts));
  await append('transactions', await onlyNew('transactions', data.transactions));
}
