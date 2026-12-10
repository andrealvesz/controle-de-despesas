import { useState, type ReactNode } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { Button, Chip, ChipRow, Field, FormTop, PasswordField } from '@/shared/components';
import { colors, spacing, typography } from '@/shared/theme';
import { apiErrorMessage } from '@/shared/utils/api-error';
import { useLogin, useRegister } from '../hooks/use-auth';
import { useAuthStore } from '../store/auth-store';

type Errors = Partial<Record<'name' | 'email' | 'password' | 'confirm' | 'form', string>>;

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const MIN_PASSWORD = 8;

type Props = {
  onSuccess: () => void;
  /** Substitui o texto de abertura no topo. */
  header?: ReactNode;
  /** Vem depois do botão principal. */
  footer?: ReactNode;
};

/** Formulário de entrar / criar conta. */
export function AuthForm({ onSuccess, header, footer }: Props) {
  const expiredEmail = useAuthStore((s) => (s.token ? undefined : s.user?.email));
  const [mode, setMode] = useState<'login' | 'register'>('login');
  const [name, setName] = useState('');
  const [email, setEmail] = useState(expiredEmail ?? '');
  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [errors, setErrors] = useState<Errors>({});

  const login = useLogin();
  const register = useRegister();
  const pending = login.isPending || register.isPending;
  const creating = mode === 'register';

  const validate = (): Errors => {
    const found: Errors = {};
    if (creating && !name.trim()) found.name = 'Informe seu nome.';
    if (!EMAIL.test(email.trim())) found.email = 'Informe um e-mail válido.';
    if (!password) found.password = 'Informe a senha.';
    else if (creating && password.length < MIN_PASSWORD) {
      found.password = `A senha precisa ter pelo menos ${MIN_PASSWORD} caracteres.`;
    }
    if (creating && confirm !== password) found.confirm = 'As senhas não são iguais.';
    return found;
  };

  const submit = () => {
    const found = validate();
    setErrors(found);
    if (Object.keys(found).length > 0) return;
    const handlers = {
      onSuccess,
      onError: (e: unknown) => setErrors({ form: apiErrorMessage(e) }),
    };
    if (creating) register.mutate({ name: name.trim(), email: email.trim(), password }, handlers);
    else login.mutate({ email: email.trim(), password }, handlers);
  };

  const switchMode = (next: 'login' | 'register') => {
    setErrors({});
    setConfirm('');
    setMode(next);
  };

  return (
    <View>
      <FormTop>
        {header ?? (
          <View style={styles.intro}>
            <Text accessibilityRole="header" style={styles.title}>
              Seus dados em mais de um aparelho
            </Text>
            <Text style={styles.hint}>
              A conta guarda uma cópia na nuvem. O app continua funcionando sem ela.
            </Text>
          </View>
        )}
        <ChipRow>
          <Chip onNight label="Entrar" selected={!creating} onPress={() => switchMode('login')} />
          <Chip
            onNight
            label="Criar conta"
            selected={creating}
            onPress={() => switchMode('register')}
          />
        </ChipRow>
      </FormTop>

      <View style={styles.form}>
        {expiredEmail ? (
          <Text style={styles.notice}>Sua sessão venceu. Entre de novo para sincronizar.</Text>
        ) : null}
        {creating ? (
          <Field
            label="Nome"
            value={name}
            onChangeText={setName}
            autoComplete="name"
            error={errors.name}
          />
        ) : null}
        <Field
          label="E-mail"
          value={email}
          onChangeText={setEmail}
          autoCapitalize="none"
          autoCorrect={false}
          keyboardType="email-address"
          autoComplete="email"
          error={errors.email}
        />
        <PasswordField
          // Trocar de modo volta a esconder a senha.
          key={mode}
          label="Senha"
          value={password}
          onChangeText={setPassword}
          autoComplete={creating ? 'new-password' : 'current-password'}
          error={errors.password}
        />
        {creating ? (
          <>
            {errors.password ? null : <PasswordRule met={password.length >= MIN_PASSWORD} />}
            <PasswordField
              label="Repetir senha"
              value={confirm}
              onChangeText={setConfirm}
              autoComplete="new-password"
              error={errors.confirm}
            />
          </>
        ) : null}
        {errors.form ? <Text style={styles.error}>{errors.form}</Text> : null}
        <Button
          title={pending ? 'Aguarde…' : creating ? 'Criar minha conta' : 'Entrar na conta'}
          onPress={submit}
          disabled={pending}
        />
        {footer}
      </View>
    </View>
  );
}

/** A regra da senha, antes de errar; fica verde quando é cumprida. */
function PasswordRule({ met }: { met: boolean }) {
  return (
    <Text style={[styles.rule, met && styles.ruleMet]}>
      {met ? '✓ ' : ''}Pelo menos {MIN_PASSWORD} caracteres
    </Text>
  );
}

const styles = StyleSheet.create({
  intro: { gap: spacing.xs },
  title: { ...typography.title, color: colors.onNight },
  hint: { ...typography.body, color: colors.onNightMuted },
  form: { padding: spacing.md, gap: spacing.md },
  error: { ...typography.body, color: colors.expense },
  notice: { ...typography.bodyStrong, color: colors.ink },
  rule: { ...typography.caption, color: colors.inkMuted, marginTop: -spacing.sm },
  ruleMet: { color: colors.income },
});
