import { Image, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { AuthForm } from '@/features/auth';
import { useSettingsStore } from '@/features/settings';
import { StatusStrip } from '@/shared/components';
import { colors, spacing, touchTarget, typography } from '@/shared/theme';

/** Primeira tela de quem não tem login ativo: entrar, criar conta ou seguir sem conta. */
export default function WelcomeScreen() {
  const setWithoutAccount = useSettingsStore((s) => s.setWithoutAccount);

  return (
    <View style={styles.flex}>
      <StatusStrip />
      <ScrollView
        bounces={false}
        keyboardShouldPersistTaps="handled"
        automaticallyAdjustKeyboardInsets
      >
        <AuthForm
          // O app troca de tela sozinho quando o login acontece.
          onSuccess={() => {}}
          header={
            <View style={styles.brand}>
              <Image
                source={require('../assets/splash.png')}
                style={styles.mark}
                accessibilityElementsHidden
                importantForAccessibility="no"
              />
              <Text accessibilityRole="header" style={styles.name}>
                Controle de Despesas
              </Text>
              <Text style={styles.hint}>Quanto você tem, o que vence e como o mês termina.</Text>
            </View>
          }
          footer={
            <View style={styles.skip}>
              <Pressable
                accessibilityRole="button"
                onPress={() => setWithoutAccount(true)}
                style={styles.skipButton}
              >
                <Text style={styles.skipText}>Usar sem conta</Text>
              </Pressable>
              <Text style={styles.skipHint}>
                Os dados ficam só neste aparelho. Dá para entrar depois, na aba Contas.
              </Text>
            </View>
          }
        />
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1, backgroundColor: colors.background },
  brand: { gap: spacing.xs, paddingTop: spacing.md },
  mark: { width: 72, height: 72, marginLeft: -2 },
  name: { ...typography.display, color: colors.onNight },
  hint: { ...typography.body, color: colors.onNightMuted },
  skip: { alignItems: 'center' },
  skipButton: { minHeight: touchTarget, justifyContent: 'center', paddingHorizontal: spacing.md },
  skipText: { ...typography.bodyStrong, color: colors.primary },
  skipHint: { ...typography.caption, color: colors.inkMuted, textAlign: 'center' },
});
