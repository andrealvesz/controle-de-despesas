import { fireEvent, render, screen } from '@testing-library/react-native';
import type { ComponentProps } from 'react';
import { BalanceSplit } from '@/features/accounts';
import { TabBar } from '@/shared/components';

type TabBarProps = ComponentProps<typeof TabBar>;

async function renderTabBar() {
  const navigateToTab = jest.fn();
  const props = {
    state: {
      index: 0,
      routes: [
        { key: 'a', name: 'index' },
        { key: 'b', name: 'accounts' },
      ],
    },
    descriptors: { a: { options: { title: 'Resumo' } }, b: { options: { title: 'Contas' } } },
    emitter: { emit: () => ({ defaultPrevented: false }) },
    navigateToTab,
  } as unknown as TabBarProps;
  await render(<TabBar {...props} />);
  return navigateToTab;
}

test('a barra navega só para uma aba diferente da atual', async () => {
  const navigateToTab = await renderTabBar();

  await fireEvent.press(screen.getByLabelText('Resumo'));
  expect(navigateToTab).not.toHaveBeenCalled();

  await fireEvent.press(screen.getByLabelText('Contas'));
  expect(navigateToTab).toHaveBeenCalledWith('b');
});

const items = [
  { id: 'a', name: 'Banco', balanceCents: 7_500 },
  { id: 'b', name: 'Carteira', balanceCents: 2_500 },
  { id: 'c', name: 'Negativa', balanceCents: -100 },
];

test('a divisão das contas mostra só saldos positivos', async () => {
  await render(<BalanceSplit items={items} />);

  expect(screen.getByLabelText('Banco 75%, Carteira 25%')).toBeTruthy();
  expect(screen.getAllByTestId('split-segment')).toHaveLength(2);
});

test('no modo privado a divisão não revela proporções', async () => {
  await render(<BalanceSplit items={items} hidden />);

  expect(screen.getByTestId('split-flat')).toBeTruthy();
  expect(screen.queryAllByTestId('split-segment')).toHaveLength(0);
});
