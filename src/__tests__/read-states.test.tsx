/** Carregando e erro de leitura nas cinco abas. */
import AsyncStorage from '@react-native-async-storage/async-storage';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { fireEvent, render, screen } from '@testing-library/react-native';
import type { ComponentType } from 'react';
import AccountsScreen from '../../app/(tabs)/accounts';
import BudgetsScreen from '../../app/(tabs)/budgets';
import SummaryScreen from '../../app/(tabs)/index';
import ReportsScreen from '../../app/(tabs)/reports';
import TransactionsScreen from '../../app/(tabs)/transactions';

jest.mock('expo-router', () => ({ useRouter: () => ({ push: jest.fn() }) }));
jest.mock('@expo/vector-icons', () => ({ Ionicons: () => null }));

const SCREENS: [string, ComponentType][] = [
  ['Resumo', SummaryScreen],
  ['Lançamentos', TransactionsScreen],
  ['Contas', AccountsScreen],
  ['Orçamentos', BudgetsScreen],
  ['Relatórios', ReportsScreen],
];

let queryClient: QueryClient;
// O armazenamento de teste já é um jest.fn: guardamos a implementação para devolvê-la.
const getItem = AsyncStorage.getItem as jest.Mock;
const readStorage = getItem.getMockImplementation()!;

async function renderScreen(Screen: ComponentType) {
  queryClient = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  await render(
    <QueryClientProvider client={queryClient}>
      <Screen />
    </QueryClientProvider>,
  );
}

beforeEach(() => AsyncStorage.clear());
afterEach(() => {
  getItem.mockImplementation(readStorage);
  queryClient.clear();
});

describe.each(SCREENS)('%s', (_name, Screen) => {
  test('enquanto lê, mostra skeleton e nenhum valor', async () => {
    getItem.mockImplementation(() => new Promise(() => {}));

    await renderScreen(Screen);

    expect(screen.getAllByLabelText('Carregando').length).toBeGreaterThan(0);
    expect(screen.queryAllByText(/R\$/)).toHaveLength(0);
  });

  test('se a leitura falha, avisa e permite tentar de novo', async () => {
    await AsyncStorage.setItem('cd:v1:transactions', '{quebrado');

    await renderScreen(Screen);

    expect(await screen.findByText('Não foi possível ler seus dados')).toBeTruthy();
    expect(screen.queryAllByText(/R\$/)).toHaveLength(0);

    await AsyncStorage.setItem('cd:v1:transactions', '[]');
    await fireEvent.press(screen.getByText('Tentar de novo'));

    expect(await screen.findAllByText(/R\$|Nenhum|Cadastr|Defina/)).toBeTruthy();
    expect(screen.queryByText('Não foi possível ler seus dados')).toBeNull();
  });
});
