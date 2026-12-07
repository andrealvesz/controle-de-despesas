import { useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { Button, Field } from '@/shared/components';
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

  return (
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
        title={mode === 'login' ? 'Entrar' : 'Criar conta'}
        onPress={submit}
        disabled={pending}
      />
      <Button
        title={mode === 'login' ? 'Não tenho conta' : 'Já tenho conta'}
        variant="secondary"
        onPress={() => {
          setError(null);
          setMode(mode === 'login' ? 'register' : 'login');
        }}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  form: { gap: spacing.md },
  error: { ...typography.body, color: colors.expense },
});
