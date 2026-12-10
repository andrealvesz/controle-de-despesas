import AsyncStorage from '@react-native-async-storage/async-storage';
import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';

type SettingsState = {
  privacyMode: boolean;
  biometricLock: boolean;
  /** A pessoa escolheu "Usar sem conta": o app abre direto. */
  withoutAccount: boolean;
  setWithoutAccount: (value: boolean) => void;
  reset: () => void;
  setPrivacyMode: (value: boolean) => void;
  setBiometricLock: (value: boolean) => void;
};

const initial = { privacyMode: false, biometricLock: false, withoutAccount: false };

export const useSettingsStore = create<SettingsState>()(
  persist(
    (set) => ({
      ...initial,
      setWithoutAccount: (withoutAccount) => set({ withoutAccount }),
      reset: () => set(initial),
      setPrivacyMode: (privacyMode) => set({ privacyMode }),
      setBiometricLock: (biometricLock) => set({ biometricLock }),
    }),
    { name: 'cd:v1:settings', storage: createJSONStorage(() => AsyncStorage) },
  ),
);
