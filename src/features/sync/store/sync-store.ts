import AsyncStorage from '@react-native-async-storage/async-storage';
import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';

type SyncState = {
  cursor: number;
  lastPushAt: number;
  /** Quando a última sincronização terminou (ms), ou null se nunca sincronizou. */
  lastSyncAt: number | null;
  markSynced: (cursor: number, lastPushAt: number) => void;
  reset: () => void;
};

const initial = { cursor: 0, lastPushAt: 0, lastSyncAt: null };

export const useSyncStore = create<SyncState>()(
  persist(
    (set) => ({
      ...initial,
      markSynced: (cursor, lastPushAt) => set({ cursor, lastPushAt, lastSyncAt: Date.now() }),
      reset: () => set(initial),
    }),
    { name: 'cd:v1:sync', storage: createJSONStorage(() => AsyncStorage) },
  ),
);
