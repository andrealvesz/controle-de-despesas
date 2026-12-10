/** Sair apaga o aparelho, mas só depois de enviar o que falta (ou com a pessoa insistindo). */
import AsyncStorage from '@react-native-async-storage/async-storage';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { fireEvent, render, screen, waitFor } from '@testing-library/react-native';
import { Alert, type AlertButton } from 'react-native';
import { useAuthStore } from '@/features/auth';
import { useSettingsStore } from '@/features/settings';
import { SyncCard } from '@/features/sync';
import { runSync } from '@/features/sync/services/sync-service';

jest.mock('@/features/sync/services/sync-service', () => ({ runSync: jest.fn() }));

const alert = jest.spyOn(Alert, 'alert').mockImplementation(() => {});

/** Toca num botão do último alerta aberto. */
const answer = (text: string) => {
  const buttons = alert.mock.calls.at(-1)?.[2] as AlertButton[];
  buttons.find((b) => b.text === text)?.onPress?.();
};

const stored = () => AsyncStorage.getItem('cd:v1:transactions');

let queryClient: QueryClient;

beforeEach(async () => {
  jest.clearAllMocks();
  await AsyncStorage.clear();
  await AsyncStorage.setItem('cd:v1:transactions', '[{"id":"t1"}]');
  await AsyncStorage.setItem('outro-app', 'fica');
  useAuthStore.getState().setSession('t', { id: 'u', name: 'Ana', email: 'ana@exemplo.com' });
  useSettingsStore.getState().setPrivacyMode(true);
  queryClient = new QueryClient({ defaultOptions: { mutations: { retry: false } } });
  await render(
    <QueryClientProvider client={queryClient}>
      <SyncCard onLoginPress={() => {}} />
    </QueryClientProvider>,
  );
  await fireEvent.press(screen.getByText('Sair da conta'));
});

afterEach(() => queryClient.clear());

test('cancelar não muda nada', async () => {
  answer('Cancelar');

  expect(runSync).not.toHaveBeenCalled();
  expect(await stored()).not.toBeNull();
});

test('sincroniza e só então apaga dados, preferências e login', async () => {
  jest.mocked(runSync).mockImplementation(async () => {
    expect(await stored()).not.toBeNull(); // ainda não apagou
    return { cursor: 1, lastPushAt: 1 };
  });

  answer('Sair');

  await waitFor(() => expect(useAuthStore.getState().token).toBeNull());
  expect(runSync).toHaveBeenCalled();
  expect(await stored()).toBeNull();
  expect(useAuthStore.getState().user).toBeNull();
  expect(useSettingsStore.getState().privacyMode).toBe(false);
  expect(await AsyncStorage.getItem('outro-app')).toBe('fica');
});

test('sem conseguir enviar, não apaga até a pessoa confirmar a perda', async () => {
  jest.mocked(runSync).mockRejectedValue(new Error('Sem conexão com o servidor.'));

  answer('Sair');

  await waitFor(() => expect(alert.mock.calls.at(-1)?.[0]).toBe('Não foi possível sincronizar'));
  expect(await stored()).not.toBeNull();
  expect(useAuthStore.getState().token).toBe('t');

  answer('Sair e apagar');

  await waitFor(() => expect(useAuthStore.getState().token).toBeNull());
  expect(await stored()).toBeNull();
});
