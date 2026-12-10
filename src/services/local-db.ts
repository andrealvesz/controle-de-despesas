import AsyncStorage from '@react-native-async-storage/async-storage';

const PREFIX = 'cd:v1:';
const TOMBSTONES = 'tombstones:';

/** Campo gravado automaticamente em cada registro (relógio do aparelho, em ms). */
type Stamped = { updatedAt?: number };
type Tombstone = { id: string; updatedAt: number };

export type ChangedRecord = {
  id: string;
  data: Record<string, unknown>;
  updatedAt: number;
  deleted: boolean;
};

async function readRaw<T>(key: string): Promise<T[] | null> {
  const raw = await AsyncStorage.getItem(PREFIX + key);
  if (raw === null) return null;
  // Dado ilegível é erro, não coleção vazia: senão a próxima gravação o apagaria.
  const parsed: unknown = JSON.parse(raw);
  if (!Array.isArray(parsed)) throw new Error(`Coleção "${key}" ilegível`);
  return parsed as T[];
}

const writeRaw = (key: string, items: unknown[]) =>
  AsyncStorage.setItem(PREFIX + key, JSON.stringify(items));

/** Lê uma coleção JSON local. Retorna `fallback` se não existir e falha se estiver corrompida. */
export async function readCollection<T>(key: string, fallback: T[] = []): Promise<T[]> {
  return (await readRaw<T>(key)) ?? fallback;
}

const withoutStamp = (item: object) => {
  const { updatedAt: _ignored, ...rest } = item as Record<string, unknown>;
  return JSON.stringify(rest);
};

/**
 * Grava a coleção e registra o que mudou para a sincronização:
 * registros novos/alterados recebem `updatedAt = agora`; registros removidos viram "tombstones".
 * `previousFallback` é o conteúdo que a coleção tinha antes da primeira gravação (ex.: categorias padrão).
 */
export async function writeCollection<T extends { id: string }>(
  key: string,
  items: T[],
  previousFallback: T[] = [],
): Promise<void> {
  const previous = await readCollection<T & Stamped>(key, previousFallback);
  const previousById = new Map(previous.map((item) => [item.id, item]));
  const now = Date.now();

  const stamped = items.map((item) => {
    const old = previousById.get(item.id);
    const unchanged = old !== undefined && withoutStamp(old) === withoutStamp(item);
    return { ...item, updatedAt: unchanged ? (old.updatedAt ?? now) : now };
  });

  const keptIds = new Set(items.map((item) => item.id));
  const tombstones = (await readCollection<Tombstone>(TOMBSTONES + key)).filter(
    (t) => !keptIds.has(t.id),
  );
  for (const removed of previous) {
    if (!keptIds.has(removed.id)) {
      const existing = tombstones.findIndex((t) => t.id === removed.id);
      const tombstone = { id: removed.id, updatedAt: now };
      if (existing >= 0) tombstones[existing] = tombstone;
      else tombstones.push(tombstone);
    }
  }

  await writeRaw(key, stamped);
  await writeRaw(TOMBSTONES + key, tombstones);
}

/** Registros alterados ou removidos localmente desde `since` (inclusive). */
export async function readChangesSince(key: string, since: number): Promise<ChangedRecord[]> {
  const items = await readCollection<{ id: string } & Stamped>(key);
  const tombstones = await readCollection<Tombstone>(TOMBSTONES + key);
  return [
    ...items
      .filter((item) => (item.updatedAt ?? 0) >= since)
      .map((item) => ({
        id: item.id,
        data: item as Record<string, unknown>,
        updatedAt: item.updatedAt ?? 0,
        deleted: false,
      })),
    ...tombstones
      .filter((t) => t.updatedAt >= since)
      .map((t) => ({ id: t.id, data: { id: t.id }, updatedAt: t.updatedAt, deleted: true })),
  ];
}

/**
 * Aplica alterações vindas do servidor sem re-carimbar (preserva o `updatedAt` remoto).
 * Se a versão local for mais nova que a remota, a local é mantida.
 */
export async function applyRemoteChanges(
  key: string,
  records: ChangedRecord[],
  fallback: Array<{ id: string }> = [],
): Promise<void> {
  if (records.length === 0) return;
  const items = new Map(
    (await readCollection<{ id: string } & Stamped>(key, fallback as Array<{ id: string }>)).map(
      (item) => [item.id, item] as const,
    ),
  );
  const tombstones = new Map(
    (await readCollection<Tombstone>(TOMBSTONES + key)).map((t) => [t.id, t] as const),
  );

  for (const record of records) {
    const localStamp = Math.max(
      items.get(record.id)?.updatedAt ?? 0,
      tombstones.get(record.id)?.updatedAt ?? 0,
    );
    if (localStamp > record.updatedAt) continue;
    if (record.deleted) {
      items.delete(record.id);
      tombstones.set(record.id, { id: record.id, updatedAt: record.updatedAt });
    } else {
      items.set(record.id, { ...record.data, id: record.id, updatedAt: record.updatedAt });
      tombstones.delete(record.id);
    }
  }

  await writeRaw(key, [...items.values()]);
  await writeRaw(TOMBSTONES + key, [...tombstones.values()]);
}

export function newId(): string {
  return `${Date.now().toString(36)}${Math.random().toString(36).slice(2, 8)}`;
}

/** Apaga tudo o que o app guardou no aparelho. */
export async function clearLocalData(): Promise<void> {
  const keys = await AsyncStorage.getAllKeys();
  await AsyncStorage.multiRemove(keys.filter((key) => key.startsWith(PREFIX)));
}
