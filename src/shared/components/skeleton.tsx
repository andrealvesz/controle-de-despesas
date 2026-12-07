import { useEffect, useState } from 'react';
import { AccessibilityInfo, Animated, StyleSheet, View, type DimensionValue } from 'react-native';
import { colors, radius, spacing } from '@/shared/theme';

/** Pulso suave; parado quando o sistema pede menos movimento. */
function usePulse() {
  const [opacity] = useState(() => new Animated.Value(1));
  const [reduceMotion, setReduceMotion] = useState(true);

  useEffect(() => {
    void AccessibilityInfo.isReduceMotionEnabled().then(setReduceMotion);
    const subscription = AccessibilityInfo.addEventListener('reduceMotionChanged', setReduceMotion);
    return () => subscription.remove();
  }, []);

  useEffect(() => {
    if (reduceMotion) return;
    const loop = Animated.loop(
      Animated.sequence([
        Animated.timing(opacity, { toValue: 0.45, duration: 700, useNativeDriver: true }),
        Animated.timing(opacity, { toValue: 1, duration: 700, useNativeDriver: true }),
      ]),
    );
    loop.start();
    return () => {
      loop.stop();
      opacity.setValue(1);
    };
  }, [reduceMotion, opacity]);

  return opacity;
}

type BlockProps = {
  height: number;
  width?: DimensionValue;
  /** Sobre o cabeçalho escuro. */
  onNight?: boolean;
};

/** Bloco do tamanho do conteúdo que ainda não chegou. */
export function Skeleton({ height, width = '100%', onNight }: BlockProps) {
  const opacity = usePulse();
  return (
    <Animated.View
      accessible
      accessibilityLabel="Carregando"
      style={[styles.block, { height, width, opacity }, onNight ? styles.onNight : styles.onPaper]}
    />
  );
}

export function SkeletonRows({ count = 4 }: { count?: number }) {
  return (
    <View style={styles.rows}>
      {Array.from({ length: count }, (_, index) => (
        <Skeleton key={index} height={52} />
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  block: { borderRadius: radius.sm },
  onNight: { backgroundColor: colors.onNightSoft },
  onPaper: { backgroundColor: colors.surfaceMuted },
  rows: { gap: spacing.sm },
});
