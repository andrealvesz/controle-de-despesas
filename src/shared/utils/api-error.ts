import axios from 'axios';

/** Mensagem amigável (pt-BR) para erros de chamadas à API. */
export function apiErrorMessage(error: unknown): string {
  if (axios.isAxiosError(error)) {
    const apiMessage = (error.response?.data as { error?: { message?: string } } | undefined)?.error
      ?.message;
    if (apiMessage) return apiMessage;
    if (!error.config?.baseURL) return 'Configure EXPO_PUBLIC_API_URL para usar a sincronização.';
    if (!error.response) return 'Sem conexão com o servidor.';
  }
  return error instanceof Error ? error.message : 'Algo deu errado. Tente novamente.';
}
