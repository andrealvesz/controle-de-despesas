import AsyncStorage from '@react-native-async-storage/async-storage';
import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';

type SettingsState = {
  privacyMode: boolean;
  biometricLock: boolean;
  setPrivacyMode: (value: boolean) => void;
  setBiometricLock: (value: boolean) => void;
};

export const useSettingsStore = create<SettingsState>()(
  persist(
    (set) => ({
      privacyMode: false,
      biometricLock: false,
      setPrivacyMode: (privacyMode) => set({ privacyMode }),
      setBiometricLock: (biometricLock) => set({ biometricLock }),
    }),
    { name: 'cd:v1:settings', storage: createJSONStorage(() => AsyncStorage) },
  ),
);
