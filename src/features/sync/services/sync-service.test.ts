import AsyncStorage from '@react-native-async-storage/async-storage';
import { api } from '@/services/api';
import { readCollection, writeCollection } from '@/services/local-db';
import { runSync } from './sync-service';

jest.mock('@/services/api', () => ({ api: { post: jest.fn(), get: jest.fn() } }));

const post = api.post as jest.Mock;
const get = api.get as jest.Mock;

const emptyChanges = { accounts: [], categories: [], transactions: [], budgets: [] };

beforeEach(async () => {
  await AsyncStorage.clear();
  post.mockReset().mockResolvedValue({ data: { applied: 0, ignored: 0 } });
  get.mockReset().mockResolvedValue({ data: { cursor: 0, changes: emptyChanges } });
});

describe('runSync', () => {
  it('envia o que mudou localmente e guarda o novo cursor', async () => {
    await writeCollection('accounts', [{ id: 'a1', name: 'Nubank' }]);
    get.mockResolvedValue({ data: { cursor: 7, changes: emptyChanges } });

    const result = await runSync({ cursor: 3, lastPushAt: 0 });

    const pushed = post.mock.calls[0][1].changes.accounts;
    expect(pushed).toHaveLength(1);
    expect(pushed[0]).toMatchObject({ id: 'a1', deleted: false });
    expect(get).toHaveBeenCalledWith('/sync/pull', { params: { since: 3 } });
    expect(result.cursor).toBe(7);
    expect(result.lastPushAt).toBeGreaterThan(0);
  });

  it('não reenvia o que já foi enviado antes', async () => {
    await writeCollection('accounts', [{ id: 'a1', name: 'Nubank' }]);
    const first = await runSync({ cursor: 0, lastPushAt: 0 });
    post.mockClear();
    // passa tempo para que `lastPushAt` fique depois da última alteração
    const later = { ...first, lastPushAt: first.lastPushAt + 1_000 };
    await runSync(later);
    expect(post.mock.calls[0][1].changes.accounts).toEqual([]);
  });

  it('aplica no aparelho o que veio do servidor', async () => {
    get.mockResolvedValue({
      data: {
        cursor: 1,
        changes: {
          ...emptyChanges,
          accounts: [
            {
              id: 'a2',
              data: { id: 'a2', name: 'Do outro aparelho' },
              updatedAt: 10,
              deleted: false,
            },
          ],
        },
      },
    });
    await runSync({ cursor: 0, lastPushAt: 0 });
    expect(await readCollection('accounts')).toEqual([
      { id: 'a2', name: 'Do outro aparelho', updatedAt: 10 },
    ]);
  });
});
