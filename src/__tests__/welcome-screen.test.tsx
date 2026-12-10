/** A primeira tela deixa usar o app sem conta. */
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { fireEvent, render, screen } from '@testing-library/react-native';
import { useSettingsStore } from '@/features/settings';
import WelcomeScreen from '../../app/welcome';

test('"Usar sem conta" libera o app', async () => {
  const queryClient = new QueryClient();
  await render(
    <QueryClientProvider client={queryClient}>
      <WelcomeScreen />
    </QueryClientProvider>,
  );
  expect(useSettingsStore.getState().withoutAccount).toBe(false);

  await fireEvent.press(screen.getByText('Usar sem conta'));

  expect(useSettingsStore.getState().withoutAccount).toBe(true);
  queryClient.clear();
});
