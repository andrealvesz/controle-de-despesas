/** O que os formulários gravam: o redesign muda a aparência, não os dados. */
import AsyncStorage from '@react-native-async-storage/async-storage';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { fireEvent, render, screen, waitFor } from '@testing-library/react-native';
import type { ReactNode } from 'react';
import { AccountForm } from '@/features/accounts';
import { TransactionForm } from '@/features/transactions';
import CategoriesScreen from '../../app/categories';

jest.mock('@expo/vector-icons', () => ({ Ionicons: () => null }));

const account = {
  id: 'bank',
  name: 'Banco',
  type: 'checking',
  initialBalanceCents: 0,
  color: '#0F766E',
};

let queryClient: QueryClient;

async function renderWithData(ui: ReactNode) {
  queryClient = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  await render(<QueryClientProvider client={queryClient}>{ui}</QueryClientProvider>);
}

beforeEach(async () => {
  await AsyncStorage.clear();
  await AsyncStorage.setItem('cd:v1:accounts', JSON.stringify([account]));
});

afterEach(() => queryClient?.clear());

test('salva um lançamento com tipo, valor, descrição e conta', async () => {
  const onSubmit = jest.fn();
  await renderWithData(<TransactionForm onSubmit={onSubmit} />);

  await fireEvent.press(screen.getByText('Receita'));
  await fireEvent.changeText(screen.getByLabelText('Valor'), '12,50');
  await fireEvent.changeText(screen.getByLabelText('Descrição'), 'Venda');
  await fireEvent.press(await screen.findByText('Banco'));
  await fireEvent.press(screen.getByText('Salvar lançamento'));

  expect(onSubmit).toHaveBeenCalledWith(
    expect.objectContaining({
      type: 'income',
      amountCents: 1250,
      description: 'Venda',
      accountId: 'bank',
    }),
  );
});

test('o lançamento rápido preenche o valor e a descrição', async () => {
  await renderWithData(<TransactionForm onSubmit={jest.fn()} />);

  await fireEvent.changeText(screen.getByLabelText('Lançamento rápido'), 'almoço 35,90');
  await fireEvent.press(screen.getByText('Preencher a partir do texto'));

  expect(screen.getByLabelText('Valor').props.value).toBe('35,90');
  expect(screen.getByLabelText('Descrição').props.value).toMatch(/almoço/i);
});

test('cria um cartão com fechamento, vencimento e limite', async () => {
  const onSubmit = jest.fn();
  await renderWithData(<AccountForm onSubmit={onSubmit} />);

  await fireEvent.press(screen.getByText('Cartão de crédito'));
  await fireEvent.changeText(screen.getByLabelText('Nome'), 'Cartão');
  await fireEvent.changeText(screen.getByLabelText('Dia de fechamento (1–28)'), '5');
  await fireEvent.changeText(screen.getByLabelText('Dia de vencimento (1–28)'), '10');
  await fireEvent.changeText(screen.getByLabelText('Limite'), '1000');
  await fireEvent.press(screen.getByText('Criar conta'));

  expect(onSubmit).toHaveBeenCalledWith(
    expect.objectContaining({ name: 'Cartão', closingDay: 5, dueDay: 10, limitCents: 100_000 }),
  );
});

test('escolhe a cor da conta pela amostra', async () => {
  const onSubmit = jest.fn();
  await renderWithData(<AccountForm onSubmit={onSubmit} />);

  await fireEvent.changeText(screen.getByLabelText('Nome'), 'Banco');
  await fireEvent.press(screen.getByLabelText('Roxo'));
  await fireEvent.press(screen.getByText('Criar conta'));

  expect(onSubmit).toHaveBeenCalledWith(expect.objectContaining({ color: '#7C3AED' }));
  expect(screen.queryByText(/#7C3AED/)).toBeNull();
});

test('o campo em destaque mostra a dica quando vazio e o valor quando preenchido', async () => {
  await renderWithData(<TransactionForm onSubmit={jest.fn()} />);
  const shown = (text: string) => screen.queryByText(text, { includeHiddenElements: true });
  expect(shown('0,00')).toBeTruthy();

  await fireEvent.changeText(screen.getByLabelText('Valor'), '48,20');

  expect(shown('48,20')).toBeTruthy();
  expect(shown('0,00')).toBeNull();
});

test('os campos de valor ignoram o que não é número', async () => {
  await renderWithData(<TransactionForm onSubmit={jest.fn()} />);

  await fireEvent.changeText(screen.getByLabelText('Valor'), 'abc48,2x');

  expect(screen.getByLabelText('Valor').props.value).toBe('48,2');
});

test('adiciona uma categoria de receita', async () => {
  await renderWithData(<CategoriesScreen />);

  await fireEvent.press(screen.getByText('Receita'));
  await fireEvent.changeText(screen.getByLabelText('Nome'), 'Bicos');
  await fireEvent.press(screen.getByText('Adicionar'));

  await waitFor(async () => {
    const stored = JSON.parse((await AsyncStorage.getItem('cd:v1:categories')) ?? '[]');
    expect(stored).toContainEqual(expect.objectContaining({ name: 'Bicos', kind: 'income' }));
  });
});
