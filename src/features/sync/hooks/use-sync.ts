import { useMutation, useQueryClient } from '@tanstack/react-query';
import { useCallback, useEffect, useRef } from 'react';
import { useAuthStore } from '@/features/auth';
import { DEFAULT_CATEGORIES } from '@/features/categories';
import { runSync } from '../services/sync-service';
import { useSyncStore } from '../store/sync-store';

/** Sincroniza agora. Após terminar, recarrega todos os dados da tela. */
export function useSync() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async () => {
      if (!useAuthStore.getState().token) throw new Error('Entre na sua conta para sincronizar.');
      const { cursor, lastPushAt } = useSyncStore.getState();
      return runSync({ cursor, lastPushAt }, { categories: DEFAULT_CATEGORIES });
    },
    onSuccess: ({ cursor, lastPushAt }) => {
      useSyncStore.getState().markSynced(cursor, lastPushAt);
      return queryClient.invalidateQueries();
    },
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

/** Sai da conta e zera a posição de sincronização; os dados continuam no aparelho. */
export function useSignOut() {
  const clearSession = useAuthStore((s) => s.clearSession);
  const reset = useSyncStore((s) => s.reset);
  return useCallback(() => {
    clearSession();
    reset();
  }, [clearSession, reset]);
}
