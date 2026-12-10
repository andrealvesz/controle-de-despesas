import { StyleSheet, View } from 'react-native';
import { colors, spacing } from '@/shared/theme';

const SHADES = [colors.onNight, colors.forecast, 'rgba(255,255,255,0.45)'];

type Props = {
  items: { id: string; name: string; balanceCents: number }[];
  /** Modo privado: uma faixa lisa, sem revelar proporções. */
  hidden?: boolean;
};

/** Como o total se divide entre as contas com saldo positivo. */
export function BalanceSplit({ items, hidden }: Props) {
  const positive = items
    .filter((i) => i.balanceCents > 0)
    .sort((a, b) => b.balanceCents - a.balanceCents);
  if (positive.length < 2) return null;
  const total = positive.reduce((sum, i) => sum + i.balanceCents, 0);

  const description = hidden
    ? 'Divisão entre contas oculta'
    : positive.map((i) => `${i.name} ${Math.round((i.balanceCents / total) * 100)}%`).join(', ');

  return (
    <View accessible accessibilityLabel={description} style={styles.bar}>
      {hidden ? (
        <View testID="split-flat" style={[styles.segment, styles.flat]} />
      ) : (
        positive.map((item, index) => (
          <View
            key={item.id}
            testID="split-segment"
            style={[
              styles.segment,
              { flex: item.balanceCents, backgroundColor: SHADES[index % SHADES.length] },
            ]}
          />
        ))
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  bar: { flexDirection: 'row', gap: 3, height: 10, marginTop: spacing.compact },
  segment: { height: 10, minWidth: 3 },
  flat: { flex: 1, backgroundColor: colors.onNightSoft },
});
