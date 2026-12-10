/** Vindo de "Pagar fatura", o lançamento já é a transferência certa: basta salvar. */
import AsyncStorage from '@react-native-async-storage/async-storage';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { fireEvent, render, screen, waitFor } from '@testing-library/react-native';
import TransactionScreen from '../../app/transaction';

const mockBack = jest.fn();
jest.mock('expo-router', () => ({
  Stack: { Screen: () => null },
  useRouter: () => ({ back: mockBack }),
  useLocalSearchParams: () => ({ payCard: 'card', amount: '12345' }),
}));

const account = (id: string, name: string, type: string) => ({
  id,
  name,
  type,
  initialBalanceCents: 0,
  color: '#0F766E',
});

let queryClient: QueryClient;

afterEach(() => queryClient.clear());

test('salva a transferência da conta corrente para o cartão', async () => {
  await AsyncStorage.setItem(
    'cd:v1:accounts',
    JSON.stringify([
      account('bank', 'Banco', 'checking'),
      account('card', 'Cartão azul', 'credit_card'),
    ]),
  );
  queryClient = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  await render(
    <QueryClientProvider client={queryClient}>
      <TransactionScreen />
    </QueryClientProvider>,
  );
  await waitFor(() => expect(screen.getByLabelText('Valor').props.value).toBe('123,45'));

  await fireEvent.press(screen.getByText('Salvar lançamento'));

  await waitFor(() => expect(mockBack).toHaveBeenCalled());
  const stored = JSON.parse((await AsyncStorage.getItem('cd:v1:transactions')) ?? '[]');
  expect(stored).toEqual([
    expect.objectContaining({
      type: 'transfer',
      amountCents: 12_345,
      accountId: 'bank',
      toAccountId: 'card',
      description: 'Pagamento Cartão azul',
      paid: true,
    }),
  ]);
});
