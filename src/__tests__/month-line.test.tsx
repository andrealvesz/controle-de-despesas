import { render, screen } from '@testing-library/react-native';
import { StyleSheet } from 'react-native';
import { MonthLine } from '@/features/transactions';

const days = [
  { date: '2026-12-01', balanceCents: 10_000, kind: 'past' as const },
  { date: '2026-12-02', balanceCents: 5_000, kind: 'today' as const },
  { date: '2026-12-03', balanceCents: -2_000, kind: 'future' as const },
];

const heights = () =>
  screen.getAllByTestId('month-bar').map((bar) => StyleSheet.flatten(bar.props.style).height);

test('as alturas acompanham o saldo, inclusive negativo', async () => {
  await render(<MonthLine days={days} />);

  const [first, today, negative] = heights() as number[];
  expect(today).toBeCloseTo(first / 2);
  expect(negative).toBeCloseTo(first / 5);
});

test('no modo privado as barras não revelam valores', async () => {
  await render(<MonthLine days={days} hidden />);

  expect(new Set(heights()).size).toBe(1);
  expect(screen.getByLabelText('Saldo dia a dia em dezembro, oculto')).toBeTruthy();
});
