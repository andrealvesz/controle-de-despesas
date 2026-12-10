import { Pressable, StyleSheet, Text, View } from 'react-native';
import { colors, fonts, spacing, typography } from '@/shared/theme';
import { addMonthsToKey, currentMonthKey, monthLabel, shortMonthLabel } from '@/shared/utils/date';
import { useMonthStore } from '../store/month-store';

/** Dois meses antes, o escolhido e o seguinte. */
const OFFSETS = [-2, -1, 0, 1];
const ADJACENT: Record<number, string> = { [-1]: 'Mês anterior', 1: 'Próximo mês' };

const tabText = (key: string) => {
  const year = key.slice(0, 4);
  const short = shortMonthLabel(key);
  return year === currentMonthKey().slice(0, 4) ? short : `${short} ${year.slice(2)}`;
};

/** Divisórias de mês no pé do cabeçalho; a escolhida se une ao conteúdo. */
export function MonthSelector() {
  const monthKey = useMonthStore((s) => s.monthKey);
  const setMonthKey = useMonthStore((s) => s.setMonthKey);
  return (
    <View accessibilityRole="tablist" style={styles.row}>
      {OFFSETS.map((offset) => {
        const key = addMonthsToKey(monthKey, offset);
        const selected = offset === 0;
        return (
          <Pressable
            key={key}
            accessibilityRole="tab"
            accessibilityState={{ selected }}
            accessibilityLabel={ADJACENT[offset] ?? monthLabel(key)}
            accessibilityHint={ADJACENT[offset] ? monthLabel(key) : undefined}
            onPress={() => setMonthKey(key)}
            style={[styles.tab, selected && styles.selected]}
          >
            <Text
              numberOfLines={1}
              maxFontSizeMultiplier={1.3}
              style={[styles.text, selected && styles.selectedText]}
            >
              {tabText(key)}
            </Text>
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', gap: spacing.xs, marginTop: spacing.md },
  tab: {
    flex: 1,
    minHeight: 44,
    alignItems: 'center',
    justifyContent: 'center',
    borderTopLeftRadius: 10,
    borderTopRightRadius: 10,
    backgroundColor: colors.onNightSoft,
  },
  selected: { backgroundColor: colors.background },
  text: { ...typography.body, color: colors.onNight },
  selectedText: { fontFamily: fonts.extrabold, color: colors.ink },
});
