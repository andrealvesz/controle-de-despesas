import { ACCOUNT_TYPE_LABELS, type Account } from '@/features/accounts';
import type { Transaction } from '@/features/transactions';

export type ImportData = { accounts: Account[]; transactions: Transaction[] };

const TYPES = ['income', 'expense', 'transfer'];

type Fields = Record<string, unknown>;

const isObject = (value: unknown): value is Fields => typeof value === 'object' && value !== null;
const isText = (value: unknown): value is string => typeof value === 'string' && value.length > 0;

const isDate = (value: unknown) => {
  if (typeof value !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const date = new Date(`${value}T00:00:00Z`);
  return !Number.isNaN(date.getTime()) && date.toISOString().startsWith(value);
};

const isAccount = (a: unknown) =>
  isObject(a) &&
  isText(a.id) &&
  isText(a.name) &&
  isText(a.color) &&
  String(a.type) in ACCOUNT_TYPE_LABELS &&
  Number.isSafeInteger(a.initialBalanceCents);

const isTransaction = (t: unknown) =>
  isObject(t) &&
  isText(t.id) &&
  isText(t.description) &&
  Number.isSafeInteger(t.amountCents) &&
  (t.amountCents as number) > 0 &&
  TYPES.includes(String(t.type)) &&
  isDate(t.date) &&
  isText(t.accountId) &&
  Array.isArray(t.tags) &&
  typeof t.paid === 'boolean';

/**
 * Valida o arquivo inteiro antes de qualquer gravação: ou tudo é aceito, ou nada entra.
 * `knownAccountIds` são as contas que já existem no aparelho.
 */
export function parseImport(text: string, knownAccountIds: string[] = []): ImportData {
  let file: unknown;
  try {
    file = JSON.parse(text);
  } catch {
    throw new Error('O arquivo não é um JSON válido.');
  }
  if (!isObject(file) || file.version !== 1) {
    throw new Error('Este não é um arquivo de importação deste app.');
  }
  const { accounts, transactions } = file;
  if (!Array.isArray(accounts) || !Array.isArray(transactions)) {
    throw new Error('O arquivo precisa ter contas e lançamentos.');
  }

  const badAccount = accounts.findIndex((a) => !isAccount(a));
  if (badAccount >= 0) throw new Error(`A conta ${badAccount + 1} do arquivo está incompleta.`);

  const accountIds = new Set([...knownAccountIds, ...(accounts as Account[]).map((a) => a.id)]);
  const badTransaction = transactions.findIndex(
    (t) => !isTransaction(t) || !accountIds.has((t as Transaction).accountId),
  );
  if (badTransaction >= 0) {
    throw new Error(`O lançamento ${badTransaction + 1} do arquivo está incompleto.`);
  }

  return { accounts: accounts as Account[], transactions: transactions as Transaction[] };
}
