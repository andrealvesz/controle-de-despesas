import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { renderHook } from '@testing-library/react-native';
import type { ReactNode } from 'react';
import { Alert } from 'react-native';
import { useImport } from './use-import';

jest.mock('expo-document-picker', () => ({
  getDocumentAsync: async () => ({ canceled: false, assets: [{ uri: 'file:///planilha.xlsx' }] }),
}));
jest.mock('expo-file-system', () => ({
  File: class {
    text = () => Promise.reject(new Error('text encoding can’t be determined'));
  },
}));

test('explica que é preciso o arquivo .json quando o escolhido não é texto', async () => {
  const alert = jest.spyOn(Alert, 'alert').mockImplementation(() => {});
  const client = new QueryClient();
  const wrapper = ({ children }: { children: ReactNode }) => (
    <QueryClientProvider client={client}>{children}</QueryClientProvider>
  );
  const { result } = await renderHook(() => useImport(), { wrapper });

  await result.current();

  expect(alert).toHaveBeenCalledWith('Não foi possível importar', expect.stringContaining('.json'));
});
