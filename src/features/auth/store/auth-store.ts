import AsyncStorage from '@react-native-async-storage/async-storage';
import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';
import { setAuthToken } from '@/services/auth-token';
import type { AuthUser } from '../types';

type AuthState = {
  token: string | null;
  user: AuthUser | null;
  setSession: (token: string, user: AuthUser) => void;
  clearSession: () => void;
};

export const useAuthStore = create<AuthState>()(
  persist(
    (set) => ({
      token: null,
      user: null,
      setSession: (token, user) => {
        setAuthToken(token);
        set({ token, user });
      },
      clearSession: () => {
        setAuthToken(null);
        set({ token: null, user: null });
      },
    }),
    {
      name: 'cd:v1:auth',
      storage: createJSONStorage(() => AsyncStorage),
      // Reaplica o token ao interceptor do Axios quando o app reabre.
      onRehydrateStorage: () => (state) => setAuthToken(state?.token ?? null),
    },
  ),
);
