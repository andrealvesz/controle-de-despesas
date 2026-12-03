import { StyleSheet, Text } from 'react-native';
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
  const lastSyncAt = useSyncStore((s) => s.lastSyncAt);
  const sync = useSync();
  const signOut = useSignOut();

  if (!user) {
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
        disabled={sync.isPending}
      />
      <Button title="Sair da conta" variant="secondary" onPress={signOut} />
    </Card>
  );
}

const styles = StyleSheet.create({
  card: { gap: spacing.sm },
  title: { color: colors.ink, ...typography.heading },
  muted: { color: colors.inkMuted, ...typography.caption },
  error: { color: colors.expense, ...typography.caption },
});
