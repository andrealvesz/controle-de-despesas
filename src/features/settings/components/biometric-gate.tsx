import * as LocalAuthentication from 'expo-local-authentication';
import { useCallback, useEffect, useState, type ReactNode } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { Button } from '@/shared/components';
import { colors, spacing, typography } from '@/shared/theme';
import { useSettingsStore } from '../store/settings-store';

/** Exige biometria ao abrir o app quando "Bloqueio por biometria" estiver ativo. */
export function BiometricGate({ children }: { children: ReactNode }) {
  const biometricLock = useSettingsStore((s) => s.biometricLock);
  const [hydrated, setHydrated] = useState(useSettingsStore.persist.hasHydrated());
  const [unlocked, setUnlocked] = useState(false);

  useEffect(() => {
    if (hydrated) return;
    return useSettingsStore.persist.onFinishHydration(() => setHydrated(true));
  }, [hydrated]);

  const authenticate = useCallback(async () => {
    const result = await LocalAuthentication.authenticateAsync({
      promptMessage: 'Desbloquear Controle de Despesas',
      cancelLabel: 'Cancelar',
    });
    if (result.success) setUnlocked(true);
  }, []);

  useEffect(() => {
    // setUnlocked só roda após o await da biometria (assíncrono), não de forma síncrona.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    if (hydrated && biometricLock && !unlocked) void authenticate();
  }, [hydrated, biometricLock, unlocked, authenticate]);

  if (!hydrated) return null;
  if (!biometricLock || unlocked) return <>{children}</>;

  return (
    <View style={styles.container}>
      <Text style={styles.title}>App bloqueado</Text>
      <Button title="Desbloquear" onPress={() => void authenticate()} />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    padding: spacing.xl,
    gap: spacing.md,
    backgroundColor: colors.background,
  },
  title: { ...typography.title, color: colors.ink, textAlign: 'center' },
});
