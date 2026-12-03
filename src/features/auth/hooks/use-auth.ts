import { useMutation } from '@tanstack/react-query';
import { login, register } from '../services/auth-service';
import { useAuthStore } from '../store/auth-store';

export function useLogin() {
  const setSession = useAuthStore((s) => s.setSession);
  return useMutation({
    mutationFn: ({ email, password }: { email: string; password: string }) =>
      login(email, password),
    onSuccess: ({ token, user }) => setSession(token, user),
  });
}

export function useRegister() {
  const setSession = useAuthStore((s) => s.setSession);
  return useMutation({
    mutationFn: ({ name, email, password }: { name: string; email: string; password: string }) =>
      register(name, email, password),
    onSuccess: ({ token, user }) => setSession(token, user),
  });
}
