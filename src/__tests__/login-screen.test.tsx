/** Entrar e criar conta enviam os dados certos e validam antes de enviar. */
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { fireEvent, render, screen, waitFor } from '@testing-library/react-native';
import { AuthForm } from '@/features/auth';
import { login, register } from '@/features/auth/services/auth-service';

jest.mock('@/features/auth/services/auth-service', () => {
  const session = { token: 't', user: { id: 'u', name: 'Ana', email: 'ana@exemplo.com' } };
  return { login: jest.fn(async () => session), register: jest.fn(async () => session) };
});

let queryClient: QueryClient;
const onSuccess = jest.fn();

beforeEach(async () => {
  jest.clearAllMocks();
  queryClient = new QueryClient({ defaultOptions: { mutations: { retry: false } } });
  await render(
    <QueryClientProvider client={queryClient}>
      <AuthForm onSuccess={onSuccess} />
    </QueryClientProvider>,
  );
});

afterEach(() => queryClient.clear());

const type = (label: string, value: string) =>
  fireEvent.changeText(screen.getByLabelText(label), value);

test('entra com e-mail e senha', async () => {
  await type('E-mail', ' ana@exemplo.com ');
  await type('Senha', 'segredo123');
  await fireEvent.press(screen.getByText('Entrar na conta'));

  await waitFor(() => expect(onSuccess).toHaveBeenCalled());
  expect(login).toHaveBeenCalledWith('ana@exemplo.com', 'segredo123');
});

test('cria a conta pela aba "Criar conta" e exige senha de 8 caracteres', async () => {
  await fireEvent.press(screen.getByText('Criar conta'));
  await type('Nome', 'Ana');
  await type('E-mail', 'ana@exemplo.com');
  await type('Senha', 'curta');
  await fireEvent.press(screen.getByText('Criar minha conta'));

  expect(screen.getByText('A senha precisa ter pelo menos 8 caracteres.')).toBeTruthy();
  expect(register).not.toHaveBeenCalled();

  await type('Senha', 'segredo123');
  await type('Repetir senha', 'segredo124');
  await fireEvent.press(screen.getByText('Criar minha conta'));

  expect(screen.getByText('As senhas não são iguais.')).toBeTruthy();
  expect(register).not.toHaveBeenCalled();

  await type('Repetir senha', 'segredo123');
  await fireEvent.press(screen.getByText('Criar minha conta'));

  await waitFor(() =>
    expect(register).toHaveBeenCalledWith('Ana', 'ana@exemplo.com', 'segredo123'),
  );
});

test('o olho mostra e volta a esconder a senha digitada', async () => {
  const hidden = () => screen.getByLabelText('Senha').props.secureTextEntry;
  expect(hidden()).toBe(true);

  await fireEvent.press(screen.getByLabelText('Mostrar o campo Senha'));
  expect(hidden()).toBe(false);

  await fireEvent.press(screen.getByLabelText('Ocultar o campo Senha'));
  expect(hidden()).toBe(true);
});
