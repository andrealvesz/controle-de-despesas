/**
 * Comportamentos que o redesign não pode quebrar: marcar como pago, trocar de mês,
 * ocultar valores e avisar contas atrasadas.
 */
import AsyncStorage from '@react-native-async-storage/async-storage';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { fireEvent, render, screen, waitFor } from '@testing-library/react-native';
import { useSettingsStore } from '@/features/settings';
import { useMonthStore } from '@/features/transactions';
import { addDays, addMonthsToKey, currentMonthKey, todayISO } from '@/shared/utils/date';
import SummaryScreen from '../../app/(tabs)/index';

jest.mock('expo-router', () => ({ useRouter: () => ({ push: jest.fn() }) }));
jest.mock('@expo/vector-icons', () => ({ Ionicons: () => null }));

const account = {
  id: 'bank',
  name: 'Banco',
  type: 'checking',
  initialBalanceCents: 100_000,
  color: '#000000',
};

const expense = (id: string, description: string, amountCents: number, date: string) => ({
  id,
  description,
  amountCents,
  type: 'expense',
  date,
  accountId: 'bank',
  tags: [],
  paid: false,
});

let queryClient: QueryClient;

async function renderScreen() {
  queryClient = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  await render(
    <QueryClientProvider client={queryClient}>
      <SummaryScreen />
    </QueryClientProvider>,
  );
}

const storedTransactions = async () =>
  JSON.parse((await AsyncStorage.getItem('cd:v1:transactions')) ?? '[]');

beforeEach(async () => {
  await AsyncStorage.clear();
  await AsyncStorage.setItem('cd:v1:accounts', JSON.stringify([account]));
  await AsyncStorage.setItem(
    'cd:v1:transactions',
    JSON.stringify([expense('today', 'Internet', 12_345, todayISO())]),
  );
  useMonthStore.setState({ monthKey: currentMonthKey() });
  useSettingsStore.setState({ privacyMode: false });
});

afterEach(() => queryClient.clear());

test('marca um lançamento como pago', async () => {
  await renderScreen();

  await fireEvent.press(await screen.findByText('Marcar pago'));

  expect(await screen.findByText('✓ Pago')).toBeTruthy();
  await waitFor(async () => expect((await storedTransactions())[0].paid).toBe(true));
});

test('troca o mês exibido', async () => {
  await renderScreen();
  await screen.findByText('Internet');

  await fireEvent.press(screen.getByLabelText('Mês anterior'));

  expect(useMonthStore.getState().monthKey).toBe(addMonthsToKey(currentMonthKey(), -1));
  expect(screen.queryByText('Internet')).toBeNull();
});

test('oculta os valores pelo botão de olho', async () => {
  await renderScreen();
  await screen.findByText('Internet');
  expect(screen.queryAllByText(/123,45/).length).toBeGreaterThan(0);

  await fireEvent.press(screen.getByLabelText('Ocultar valores'));

  expect(screen.queryAllByText(/123,45/)).toHaveLength(0);
  expect(screen.queryAllByText(/••••/).length).toBeGreaterThan(0);
});

test('avisa contas atrasadas', async () => {
  await AsyncStorage.setItem(
    'cd:v1:transactions',
    JSON.stringify([expense('late', 'Aluguel', 150_000, addDays(todayISO(), -1))]),
  );

  await renderScreen();

  expect(await screen.findByText(/conta atrasada/)).toBeTruthy();
});

test('o topo acompanha o mês escolhido', async () => {
  await renderScreen();
  expect(await screen.findByText('Hoje você tem')).toBeTruthy();

  await fireEvent.press(screen.getByLabelText('Mês anterior'));
  expect(screen.getByText('Fechou o mês com')).toBeTruthy();

  await fireEvent.press(screen.getByLabelText('Próximo mês'));
  await fireEvent.press(screen.getByLabelText('Próximo mês'));
  expect(screen.getByText('Previsão para o fim do mês')).toBeTruthy();
});

test('sem contas, convida a cadastrar a primeira', async () => {
  await AsyncStorage.clear();

  await renderScreen();

  expect(await screen.findByText('Cadastrar conta')).toBeTruthy();
  expect(screen.queryByText('Hoje você tem')).toBeNull();
});
