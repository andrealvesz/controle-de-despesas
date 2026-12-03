import { api } from '@/services/api';
import { applyRemoteChanges, readChangesSince, type ChangedRecord } from '@/services/local-db';
import { SYNC_COLLECTIONS, type SyncCollection, type SyncCursor } from '../types';

type PullResponse = { cursor: number; changes: Record<SyncCollection, ChangedRecord[]> };

/** Conteúdo que uma coleção tem antes de qualquer gravação (ex.: categorias padrão). */
export type CollectionFallbacks = Partial<Record<SyncCollection, Array<{ id: string }>>>;

/**
 * Sincroniza com a API: envia o que mudou localmente, depois busca o que mudou no servidor.
 * Em conflito, vence o `updatedAt` mais recente (ver docs/adr/0005-sincronizacao-com-a-api.md).
 */
export async function runSync(
  state: SyncCursor,
  fallbacks: CollectionFallbacks = {},
): Promise<SyncCursor> {
  const startedAt = Date.now();

  const changes = {} as Record<SyncCollection, ChangedRecord[]>;
  for (const collection of SYNC_COLLECTIONS) {
    changes[collection] = await readChangesSince(collection, state.lastPushAt);
  }
  await api.post('/sync/push', { changes });

  const { data } = await api.get<PullResponse>('/sync/pull', { params: { since: state.cursor } });
  for (const collection of SYNC_COLLECTIONS) {
    await applyRemoteChanges(collection, data.changes[collection], fallbacks[collection]);
  }

  return { cursor: data.cursor, lastPushAt: startedAt };
}
