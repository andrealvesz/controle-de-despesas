import { StyleSheet, Text, View } from 'react-native';
import { colors, spacing, typography } from '@/shared/theme';
import { Button } from './button';

/** Falha ao ler o armazenamento: aparece no lugar do conteúdo. */
export function ReadError({ onRetry }: { onRetry: () => void }) {
  return (
    <View accessibilityRole="alert" style={styles.box}>
      <Text style={styles.title}>Não foi possível ler seus dados</Text>
      <Button title="Tentar de novo" onPress={onRetry} />
    </View>
  );
}

const styles = StyleSheet.create({
  box: { gap: spacing.md, paddingVertical: spacing.lg },
  title: { ...typography.heading, color: colors.ink, textAlign: 'center' },
});
