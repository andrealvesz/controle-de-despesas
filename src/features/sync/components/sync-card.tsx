import { Alert, StyleSheet, Text } from 'react-native';
import { useAuthStore } from '@/features/auth';
import { Button, Card } from '@/shared/components';
import { colors, spacing, typography } from '@/shared/theme';
import { apiErrorMessage } from '@/shared/utils/api-error';
import { toISODate } from '@/shared/utils/date';
import { useSignOut, useSync } from '../hooks/use-sync';
import { useSyncStore } from '../store/sync-store';

const formatWhen = (ms: number) => {
  const d = new Date(ms);
  const time = `${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`;
  return `${toISODate(d).split('-').reverse().join('/')} às ${time}`;
};

export function SyncCard({ onLoginPress }: { onLoginPress: () => void }) {
  const user = useAuthStore((s) => s.user);
  const token = useAuthStore((s) => s.token);
  const lastSyncAt = useSyncStore((s) => s.lastSyncAt);
  const sync = useSync();
  const signOut = useSignOut();

  const leave = (force: boolean) =>
    signOut.mutate(
      { force },
      {
        onError: (error) =>
          Alert.alert(
            'Não foi possível sincronizar',
            `${apiErrorMessage(error)}\n\nSe sair agora, o que ainda não foi enviado será perdido.`,
            [
              { text: 'Cancelar', style: 'cancel' },
              { text: 'Sair e apagar', style: 'destructive', onPress: () => leave(true) },
            ],
          ),
      },
    );

  const confirmSignOut = () =>
    Alert.alert(
      'Sair da conta?',
      'Os dados deste aparelho serão apagados. A cópia na nuvem continua guardada.',
      [
        { text: 'Cancelar', style: 'cancel' },
        { text: 'Sair', style: 'destructive', onPress: () => leave(false) },
      ],
    );

  if (!user || !token) {
    return (
      <Card style={styles.card}>
        <Text style={styles.title}>Sincronização</Text>
        <Text style={styles.muted}>
          Entre na sua conta para guardar os dados na nuvem e usar em outros aparelhos.
        </Text>
        <Button title="Entrar ou criar conta" onPress={onLoginPress} />
      </Card>
    );
  }

  return (
    <Card style={styles.card}>
      <Text style={styles.title}>{user.name}</Text>
      <Text style={styles.muted}>{user.email}</Text>
      <Text style={styles.muted}>
        {lastSyncAt ? `Última sincronização: ${formatWhen(lastSyncAt)}` : 'Ainda não sincronizado'}
      </Text>
      {sync.isError ? <Text style={styles.error}>{apiErrorMessage(sync.error)}</Text> : null}
      <Button
        title={sync.isPending ? 'Sincronizando…' : 'Sincronizar agora'}
        onPress={() => sync.mutate()}
        disabled={sync.isPending || signOut.isPending}
      />
      <Button
        title={signOut.isPending ? 'Saindo…' : 'Sair da conta'}
        variant="secondary"
        onPress={confirmSignOut}
        disabled={signOut.isPending}
      />
    </Card>
  );
}

const styles = StyleSheet.create({
  card: { gap: spacing.sm },
  title: { color: colors.ink, ...typography.heading },
  muted: { color: colors.inkMuted, ...typography.caption },
  error: { color: colors.expense, ...typography.caption },
});
