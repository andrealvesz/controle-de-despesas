import { StyleSheet, Text, View } from 'react-native';
import { MoneyText } from '@/features/settings';
import { colors, radius, spacing, typography } from '@/shared/theme';

type Item = { key: string; label: string; icon: string; totalCents: number; ratio: number };

/** Barras horizontais proporcionais (relatório por categoria). */
export function CategoryBars({ items, color }: { items: Item[]; color: string }) {
  return (
    <View style={styles.list}>
      {items.map((item) => (
        <View key={item.key} style={styles.item}>
          <View style={styles.header}>
            <Text style={styles.label}>
              {item.icon} {item.label}
            </Text>
            <MoneyText cents={item.totalCents} style={styles.value} />
          </View>
          <View style={styles.track}>
            <View
              style={[
                styles.fill,
                { width: `${Math.max(item.ratio * 100, 2)}%`, backgroundColor: color },
              ]}
            />
          </View>
        </View>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  list: { gap: spacing.md },
  item: { gap: spacing.xs },
  header: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    columnGap: spacing.sm,
  },
  label: { color: colors.ink, flexShrink: 1, ...typography.body },
  value: { color: colors.ink, marginLeft: 'auto', ...typography.bodyStrong },
  track: {
    height: 8,
    backgroundColor: colors.border,
    borderRadius: radius.pill,
    overflow: 'hidden',
  },
  fill: { height: 8, borderRadius: radius.pill },
});
