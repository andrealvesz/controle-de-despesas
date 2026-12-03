export const SYNC_COLLECTIONS = ['accounts', 'categories', 'transactions', 'budgets'] as const;

export type SyncCollection = (typeof SYNC_COLLECTIONS)[number];

/** Posição da sincronização guardada no aparelho. */
export type SyncCursor = {
  /** Cursor devolvido pelo servidor (`since` do próximo pull). */
  cursor: number;
  /** Início (relógio local) da última sincronização; define o que ainda precisa ser enviado. */
  lastPushAt: number;
};
