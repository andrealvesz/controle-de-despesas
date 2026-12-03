import { useRouter } from 'expo-router';
import { ScrollView, StyleSheet, Text } from 'react-native';
import { AuthForm } from '@/features/auth';
import { colors, spacing, typography } from '@/shared/theme';

export default function LoginScreen() {
  const router = useRouter();
  return (
    <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
      <Text style={styles.hint}>
        Sua conta guarda seus dados na nuvem para você usar em mais de um aparelho. O app continua
        funcionando sem conta.
      </Text>
      <AuthForm onSuccess={() => router.back()} />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  content: { padding: spacing.md, gap: spacing.md },
  hint: { color: colors.inkMuted, ...typography.caption },
});
