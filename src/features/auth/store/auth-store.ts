import AsyncStorage from '@react-native-async-storage/async-storage';
import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';
import { setAuthToken } from '@/services/auth-token';
import { isSessionExpired } from '../session';
import type { AuthUser } from '../types';

type AuthState = {
  token: string | null;
  user: AuthUser | null;
  setSession: (token: string, user: AuthUser) => void;
  clearSession: () => void;
  /** A sessão venceu: sem token, mas lembrando de quem era para pedir o login de novo. */
  expireSession: () => void;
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
      expireSession: () => {
        setAuthToken(null);
        set({ token: null });
      },
    }),
    {
      name: 'cd:v1:auth',
      storage: createJSONStorage(() => AsyncStorage),
      // Ao reabrir o app, confere se o login ainda vale e o devolve ao interceptor do Axios.
      onRehydrateStorage: () => (state) => {
        if (state?.token && isSessionExpired(state.token)) state.expireSession();
        else setAuthToken(state?.token ?? null);
      },
    },
  ),
);
