import { useMutation, useQueryClient } from '@tanstack/react-query';
import { useEffect, useRef } from 'react';
import { useAuthStore } from '@/features/auth';
import { DEFAULT_CATEGORIES } from '@/features/categories';
import { useSettingsStore } from '@/features/settings';
import { clearLocalData } from '@/services/local-db';
import { runSync } from '../services/sync-service';
import { useSyncStore } from '../store/sync-store';

let running: Promise<unknown> = Promise.resolve();

/** Uma sincronização por vez, para uma não gravar por cima da outra (nem depois de sair). */
function syncNow() {
  const next = running
    .catch(() => undefined)
    .then(async () => {
      if (!useAuthStore.getState().token) throw new Error('Entre na sua conta para sincronizar.');
      const { cursor, lastPushAt } = useSyncStore.getState();
      const result = await runSync({ cursor, lastPushAt }, { categories: DEFAULT_CATEGORIES });
      useSyncStore.getState().markSynced(result.cursor, result.lastPushAt);
      return result;
    });
  running = next;
  return next;
}

/** Sincroniza agora. Após terminar, recarrega todos os dados da tela. */
export function useSync() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: syncNow,
    onSuccess: () => queryClient.invalidateQueries(),
  });
}

/** Sincroniza uma vez ao abrir o app (ou ao entrar na conta), se houver login. */
export function useAutoSync() {
  const token = useAuthStore((s) => s.token);
  const { mutate } = useSync();
  const syncedToken = useRef<string | null>(null);

  useEffect(() => {
    if (token && syncedToken.current !== token) {
      syncedToken.current = token;
      mutate();
    }
  }, [token, mutate]);
}

/**
 * Sai da conta e apaga os dados do aparelho; a cópia na nuvem continua.
 * Antes envia o que falta. Se o envio falhar, nada é apagado; `force` apaga assim mesmo.
 */
export function useSignOut() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({ force = false }: { force?: boolean }) => {
      if (force) await running.catch(() => undefined);
      else await syncNow();
      await clearLocalData();
      useSyncStore.getState().reset();
      useSettingsStore.getState().reset();
      useAuthStore.getState().clearSession();
      queryClient.removeQueries();
    },
  });
}
