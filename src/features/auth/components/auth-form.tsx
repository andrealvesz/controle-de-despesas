import { useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { Button, Chip, ChipRow, Field, FormTop } from '@/shared/components';
import { colors, spacing, typography } from '@/shared/theme';
import { apiErrorMessage } from '@/shared/utils/api-error';
import { useLogin, useRegister } from '../hooks/use-auth';

/** Formulário de entrar / criar conta. */
export function AuthForm({ onSuccess }: { onSuccess: () => void }) {
  const [mode, setMode] = useState<'login' | 'register'>('login');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);

  const login = useLogin();
  const register = useRegister();
  const pending = login.isPending || register.isPending;

  const submit = () => {
    if (!email.trim() || !password) return setError('Informe e-mail e senha.');
    if (mode === 'register') {
      if (!name.trim()) return setError('Informe seu nome.');
      if (password.length < 8) return setError('A senha precisa ter pelo menos 8 caracteres.');
    }
    setError(null);
    const handlers = {
      onSuccess,
      onError: (e: unknown) => setError(apiErrorMessage(e)),
    };
    if (mode === 'login') login.mutate({ email: email.trim(), password }, handlers);
    else register.mutate({ name: name.trim(), email: email.trim(), password }, handlers);
  };

  const switchMode = (next: 'login' | 'register') => {
    setError(null);
    setMode(next);
  };

  return (
    <View>
      <FormTop>
        <View style={styles.intro}>
          <Text accessibilityRole="header" style={styles.title}>
            Seus dados em mais de um aparelho
          </Text>
          <Text style={styles.hint}>
            A conta guarda uma cópia na nuvem. O app continua funcionando sem ela.
          </Text>
        </View>
        <ChipRow>
          <Chip
            onNight
            label="Entrar"
            selected={mode === 'login'}
            onPress={() => switchMode('login')}
          />
          <Chip
            onNight
            label="Criar conta"
            selected={mode === 'register'}
            onPress={() => switchMode('register')}
          />
        </ChipRow>
      </FormTop>

      <View style={styles.form}>
        {mode === 'register' ? <Field label="Nome" value={name} onChangeText={setName} /> : null}
        <Field
          label="E-mail"
          value={email}
          onChangeText={setEmail}
          autoCapitalize="none"
          keyboardType="email-address"
          autoComplete="email"
        />
        <Field
          label="Senha"
          value={password}
          onChangeText={setPassword}
          secureTextEntry
          autoCapitalize="none"
        />
        {error ? <Text style={styles.error}>{error}</Text> : null}
        <Button
          title={mode === 'login' ? 'Entrar na conta' : 'Criar minha conta'}
          onPress={submit}
          disabled={pending}
        />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  intro: { gap: spacing.xs },
  title: { ...typography.title, color: colors.onNight },
  hint: { ...typography.body, color: colors.onNightMuted },
  form: { padding: spacing.md, gap: spacing.md },
  error: { ...typography.body, color: colors.expense },
});
