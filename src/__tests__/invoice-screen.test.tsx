/** A fatura mostra o total e as compras do período, e permite trocar de mês. */
import AsyncStorage from '@react-native-async-storage/async-storage';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { fireEvent, render, screen } from '@testing-library/react-native';
import { todayISO } from '@/shared/utils/date';
import InvoiceScreen from '../../app/invoice';

const mockPush = jest.fn();
jest.mock('expo-router', () => ({
  useRouter: () => ({ push: mockPush }),
  useLocalSearchParams: () => ({ cardId: 'card' }),
}));
jest.mock('@expo/vector-icons', () => ({ Ionicons: () => null }));

const card = {
  id: 'card',
  name: 'Cartão azul',
  type: 'credit_card',
  initialBalanceCents: 0,
  color: '#0F766E',
  closingDay: 5,
  dueDay: 10,
};
const purchase = {
  id: 'p',
  description: 'Mercado',
  amountCents: 12_345,
  type: 'expense',
  date: todayISO(),
  accountId: 'card',
  tags: [],
  paid: true,
};

let queryClient: QueryClient;

beforeEach(async () => {
  await AsyncStorage.clear();
  await AsyncStorage.setItem('cd:v1:accounts', JSON.stringify([card]));
  await AsyncStorage.setItem('cd:v1:transactions', JSON.stringify([purchase]));
  queryClient = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  await render(
    <QueryClientProvider client={queryClient}>
      <InvoiceScreen />
    </QueryClientProvider>,
  );
});

afterEach(() => queryClient.clear());

test('mostra o cartão, o total, o vencimento e as compras', async () => {
  expect(await screen.findByText('Mercado')).toBeTruthy();
  expect(screen.getByText('Cartão azul')).toBeTruthy();
  expect(screen.getByText('Total da fatura')).toBeTruthy();
  expect(screen.getAllByText(/123,45/).length).toBeGreaterThan(1);
  expect(screen.getByText(/10\/\d{2}\/\d{4}/)).toBeTruthy();
});

test('trocar de fatura muda as compras listadas', async () => {
  await screen.findByText('Mercado');

  await fireEvent.press(screen.getByLabelText('Fatura anterior'));
  expect(screen.getByText('Sem compras nesta fatura')).toBeTruthy();

  await fireEvent.press(screen.getByLabelText('Próxima fatura'));
  expect(screen.getByText('Mercado')).toBeTruthy();
});

test('"Pagar fatura" abre a transferência com o cartão e o valor em aberto', async () => {
  await fireEvent.press(await screen.findByText('Pagar fatura'));

  expect(mockPush).toHaveBeenCalledWith({
    pathname: '/transaction',
    params: { payCard: 'card', amount: '12345' },
  });
});

test('não oferece pagamento numa fatura sem nada em aberto', async () => {
  await screen.findByText('Mercado');

  await fireEvent.press(screen.getByLabelText('Fatura anterior'));

  expect(screen.queryByText('Pagar fatura')).toBeNull();
});
