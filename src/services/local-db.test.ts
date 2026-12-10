import AsyncStorage from '@react-native-async-storage/async-storage';
import { applyRemoteChanges, readChangesSince, readCollection, writeCollection } from './local-db';

type Item = { id: string; name: string; updatedAt?: number };

beforeEach(async () => {
  await AsyncStorage.clear();
  jest.useFakeTimers();
  jest.setSystemTime(1_000);
});

afterEach(() => jest.useRealTimers());

describe('local-db: controle de alterações', () => {
  it('carimba novos registros e só re-carimba os que mudaram', async () => {
    await writeCollection<Item>('items', [
      { id: 'a', name: 'A' },
      { id: 'b', name: 'B' },
    ]);
    jest.setSystemTime(2_000);
    const saved = await readCollection<Item>('items');
    await writeCollection<Item>('items', [saved[0], { ...saved[1], name: 'B2' }]);
    const after = await readCollection<Item>('items');
    expect(after.map((i) => i.updatedAt)).toEqual([1_000, 2_000]);
  });

  it('registra tombstone ao remover e o apaga se o registro voltar', async () => {
    await writeCollection<Item>('items', [{ id: 'a', name: 'A' }]);
    jest.setSystemTime(3_000);
    await writeCollection<Item>('items', []);
    expect(await readChangesSince('items', 0)).toEqual([
      { id: 'a', data: { id: 'a' }, updatedAt: 3_000, deleted: true },
    ]);
    await writeCollection<Item>('items', [{ id: 'a', name: 'A' }]);
    expect((await readChangesSince('items', 0)).every((c) => !c.deleted)).toBe(true);
  });

  it('readChangesSince devolve só o que mudou a partir do instante informado', async () => {
    await writeCollection<Item>('items', [{ id: 'a', name: 'A' }]);
    jest.setSystemTime(5_000);
    const [a] = await readCollection<Item>('items');
    await writeCollection<Item>('items', [a, { id: 'b', name: 'B' }]);
    const changes = await readChangesSince('items', 2_000);
    expect(changes.map((c) => c.id)).toEqual(['b']);
  });
});

describe('local-db: aplicar alterações remotas', () => {
  it('aplica a versão remota mais nova, mantém a local mais nova e respeita remoções', async () => {
    await writeCollection<Item>('items', [
      { id: 'a', name: 'local' },
      { id: 'b', name: 'local' },
    ]);
    jest.setSystemTime(9_000);
    await applyRemoteChanges('items', [
      { id: 'a', data: { id: 'a', name: 'remoto' }, updatedAt: 500, deleted: false }, // mais velho que o local
      { id: 'b', data: { id: 'b', name: 'remoto' }, updatedAt: 4_000, deleted: false }, // mais novo
      { id: 'c', data: { id: 'c', name: 'novo' }, updatedAt: 4_000, deleted: false },
    ]);
    const items = await readCollection<Item>('items');
    expect(items.find((i) => i.id === 'a')?.name).toBe('local');
    expect(items.find((i) => i.id === 'b')).toMatchObject({ name: 'remoto', updatedAt: 4_000 });
    expect(items.find((i) => i.id === 'c')?.name).toBe('novo');

    await applyRemoteChanges('items', [
      { id: 'c', data: { id: 'c' }, updatedAt: 6_000, deleted: true },
    ]);
    expect((await readCollection<Item>('items')).some((i) => i.id === 'c')).toBe(false);
  });
});

describe('local-db: dados ilegíveis', () => {
  it.each(['{quebrado', '{"id":"a"}'])(
    'não trata %s como vazio nem grava por cima',
    async (raw) => {
      await AsyncStorage.setItem('cd:v1:items', raw);

      await expect(readCollection<Item>('items')).rejects.toThrow();
      await expect(writeCollection<Item>('items', [{ id: 'b', name: 'B' }])).rejects.toThrow();
      expect(await AsyncStorage.getItem('cd:v1:items')).toBe(raw);
    },
  );
});
