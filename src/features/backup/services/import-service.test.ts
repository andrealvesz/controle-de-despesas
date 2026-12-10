import AsyncStorage from '@react-native-async-storage/async-storage';
import { readCollection } from '@/services/local-db';
import { applyImport, prepareImport } from './import-service';

const account = {
  id: 'imp-bank',
  name: 'Banco',
  type: 'checking',
  initialBalanceCents: 0,
  color: '#000000',
};
const bill = {
  id: 'imp-bill',
  description: 'Aluguel',
  amountCents: 100_000,
  type: 'expense',
  date: '2026-12-10',
  accountId: 'imp-bank',
  tags: [],
  paid: false,
};
const file = (changes: object = {}) =>
  JSON.stringify({ version: 1, accounts: [account], transactions: [bill], ...changes });

beforeEach(() => AsyncStorage.clear());

test('importa contas e lançamentos', async () => {
  await applyImport(await prepareImport(file()));

  expect(await readCollection('accounts')).toMatchObject([account]);
  expect(await readCollection('transactions')).toMatchObject([bill]);
});

test('importar de novo não duplica nem desfaz o que foi alterado no app', async () => {
  await applyImport(await prepareImport(file()));
  await AsyncStorage.setItem('cd:v1:transactions', JSON.stringify([{ ...bill, paid: true }]));

  const again = await prepareImport(file());
  await applyImport(again);

  expect(again).toEqual({ accounts: [], transactions: [] });
  expect(await readCollection('transactions')).toEqual([{ ...bill, paid: true }]);
});

test.each([
  ['texto solto', 'oi'],
  ['outro formato', '{"lancamentos": []}'],
  ['valor quebrado', file({ transactions: [{ ...bill, amountCents: 10.5 }] })],
  ['data inexistente', file({ transactions: [{ ...bill, date: '2026-02-30' }] })],
  ['conta desconhecida', file({ transactions: [{ ...bill, accountId: 'x' }] })],
  ['tipo de conta inválido', file({ accounts: [{ ...account, type: 'cofre' }] })],
])('recusa %s sem gravar nada', async (_name, text) => {
  await expect(prepareImport(text)).rejects.toThrow();
  expect(await AsyncStorage.getAllKeys()).toEqual([]);
});
