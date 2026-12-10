/** As faturas em aberto aparecem em "Vence a seguir", junto com as outras pendências. */
import { fireEvent, render, screen } from '@testing-library/react-native';
import type { Account } from '@/features/accounts';
import { DueList, type Transaction } from '@/features/transactions';
import { dueInvoices } from '@/features/transactions/utils/due';

const card: Account = {
  id: 'card',
  name: 'Cartão azul',
  type: 'credit_card',
  initialBalanceCents: 0,
  color: '#000',
  closingDay: 5,
  dueDay: 12,
};

const purchase = (id: string, date: string, amountCents: number): Transaction => ({
  id,
  description: id,
  amountCents,
  type: 'expense',
  date,
  accountId: 'card',
  tags: [],
  paid: true,
});

// Faturas: novembro (venceu 12/11), dezembro (vence 12/12) e janeiro (fora do mês).
const transactions = [
  purchase('a', '2026-11-01', 1_000),
  purchase('b', '2026-12-01', 2_000),
  purchase('c', '2026-12-08', 4_000),
];
const invoices = dueInvoices(transactions, [card], '2026-12', '2026-12-10');

test('separa a vencida da que vence no mês e deixa a do mês seguinte de fora', () => {
  expect(invoices.overdue.map((i) => i.dueDate)).toEqual(['2026-11-12']);
  expect(invoices.upcoming.map((i) => i.dueDate)).toEqual(['2026-12-12']);
});

test('mostra cada fatura com o valor em aberto e o atalho para pagar', async () => {
  const onPayInvoice = jest.fn();
  await render(
    <DueList
      overdue={[]}
      upcoming={[]}
      invoices={invoices}
      emptyText="vazio"
      onPress={jest.fn()}
      onTogglePaid={jest.fn()}
      onOpenInvoice={jest.fn()}
      onPayInvoice={onPayInvoice}
    />,
  );

  expect(screen.getAllByText('Fatura do Cartão azul')).toHaveLength(2);
  expect(screen.getByText(/1 conta atrasada/)).toBeTruthy();
  expect(screen.queryByText('vazio')).toBeNull();

  await fireEvent.press(screen.getAllByLabelText('Pagar fatura do Cartão azul')[1]);

  expect(onPayInvoice).toHaveBeenCalledWith(
    expect.objectContaining({ cardId: 'card', amountCents: 2_000 }),
  );
});
