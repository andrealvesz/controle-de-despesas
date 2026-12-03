import { Ionicons } from '@expo/vector-icons';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { colors, spacing, typography } from '@/shared/theme';
import { monthLabel } from '@/shared/utils/date';
import { useMonthStore } from '../store/month-store';

export function MonthSelector() {
  const monthKey = useMonthStore((s) => s.monthKey);
  const shiftMonth = useMonthStore((s) => s.shiftMonth);
  return (
    <View style={styles.row}>
      <Pressable accessibilityLabel="Mês anterior" onPress={() => shiftMonth(-1)} hitSlop={12}>
        <Ionicons name="chevron-back" size={24} color={colors.ink} />
      </Pressable>
      <Text style={styles.label}>{monthLabel(monthKey)}</Text>
      <Pressable accessibilityLabel="Próximo mês" onPress={() => shiftMonth(1)} hitSlop={12}>
        <Ionicons name="chevron-forward" size={24} color={colors.ink} />
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: spacing.sm,
  },
  label: { ...typography.title, color: colors.ink },
});
