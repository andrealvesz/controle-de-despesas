import { StyleSheet, View } from 'react-native';
import { colors, radius } from '@/shared/theme';

/** Barra de progresso: ratio 0..1+ ; cor muda por faixa (ok < 0.8 <= atenção < 1 <= estourou). */
export function ProgressBar({ ratio }: { ratio: number }) {
  const clamped = Math.max(0, Math.min(ratio, 1));
  const color = ratio >= 1 ? colors.expense : ratio >= 0.8 ? colors.warning : colors.primary;
  return (
    <View
      accessibilityRole="progressbar"
      accessibilityValue={{ min: 0, max: 100, now: Math.round(clamped * 100) }}
      style={styles.track}
    >
      <View style={[styles.fill, { width: `${clamped * 100}%`, backgroundColor: color }]} />
    </View>
  );
}

const styles = StyleSheet.create({
  track: {
    height: 8,
    borderRadius: radius.pill,
    backgroundColor: colors.surfaceMuted,
    overflow: 'hidden',
  },
  fill: { height: '100%', borderRadius: radius.pill },
});
