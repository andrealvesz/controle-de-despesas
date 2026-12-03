import { useAutoSync } from '../hooks/use-sync';

/** Sem UI: dispara a sincronização automática. Renderize dentro do QueryClientProvider. */
export function AutoSync() {
  useAutoSync();
  return null;
}
