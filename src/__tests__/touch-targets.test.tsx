/** Botões em forma de texto precisam de pelo menos 44 pontos para o dedo. */
import { render, screen } from '@testing-library/react-native';
import { StyleSheet } from 'react-native';
import { BudgetItem } from '@/features/budgets';
import { TransactionItem, type Transaction } from '@/features/transactions';

jest.mock('@expo/vector-icons', () => ({ Ionicons: () => null }));

const transaction: Transaction = {
  id: 't',
  description: 'Internet',
  amountCents: 1000,
  type: 'expense',
  date: '2026-12-01',
  accountId: 'bank',
  tags: [],
  paid: false,
};

const heightOf = (node: { props: { style?: unknown } } | null) =>
  StyleSheet.flatten(node?.props.style as never) as { minHeight?: number } | undefined;

test('"Marcar pago" tem área de toque suficiente', async () => {
  await render(
    <TransactionItem transaction={transaction} onPress={jest.fn()} onTogglePaid={jest.fn()} />,
  );

  const button = screen.getByRole('button', { name: 'Marcar pago' });

  expect(heightOf(button)?.minHeight).toBeGreaterThanOrEqual(44);
});

test('"Remover" de um orçamento tem área de toque suficiente', async () => {
  const progress = {
    budget: { id: 'b', categoryId: 'c', limitCents: 1000 },
    spentCents: 0,
    remainingCents: 1000,
    ratio: 0,
  };
  await render(<BudgetItem progress={progress} label="Mercado" onRemove={jest.fn()} />);

  const button = screen.getByLabelText('Remover orçamento Mercado');

  expect(heightOf(button)?.minHeight).toBeGreaterThanOrEqual(44);
});
