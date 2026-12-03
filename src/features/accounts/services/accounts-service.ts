import { newId, readCollection, writeCollection } from '@/services/local-db';
import type { Account, NewAccountInput } from '../types';

const KEY = 'accounts';

export function listAccounts(): Promise<Account[]> {
  return readCollection<Account>(KEY);
}

export async function createAccount(input: NewAccountInput): Promise<Account> {
  const items = await listAccounts();
  const account: Account = { ...input, id: newId() };
  await writeCollection(KEY, [...items, account]);
  return account;
}

export async function updateAccount(account: Account): Promise<void> {
  const items = await listAccounts();
  await writeCollection(
    KEY,
    items.map((item) => (item.id === account.id ? account : item)),
  );
}

export async function deleteAccount(id: string): Promise<void> {
  const items = await listAccounts();
  await writeCollection(
    KEY,
    items.filter((item) => item.id !== id),
  );
}
