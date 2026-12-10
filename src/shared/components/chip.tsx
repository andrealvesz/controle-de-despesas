import { Pressable, StyleSheet, Text } from 'react-native';
import { colors, fonts, radius, spacing, typography } from '@/shared/theme';

type Props = {
  label: string;
  selected?: boolean;
  /** Sobre o fundo "Noite": a seleção vira branca. */
  onNight?: boolean;
  onPress: () => void;
};

export function Chip({ label, selected, onNight, onPress }: Props) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ selected: !!selected }}
      onPress={onPress}
      style={[
        styles.chip,
        selected && styles.selected,
        onNight && styles.night,
        onNight && selected && styles.nightSelected,
      ]}
    >
      <Text
        style={[
          styles.label,
          selected && styles.labelSelected,
          onNight && styles.labelNight,
          onNight && selected && styles.labelNightSelected,
        ]}
      >
        {label}
      </Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  chip: {
    minHeight: 44,
    justifyContent: 'center',
    paddingHorizontal: spacing.md,
    borderRadius: radius.pill,
    borderWidth: 1,
    borderColor: colors.borderStrong,
    backgroundColor: colors.surface,
  },
  selected: { backgroundColor: colors.primary, borderColor: colors.primary },
  label: { ...typography.body, color: colors.ink },
  labelSelected: { color: colors.onPrimary, fontFamily: fonts.semibold },
  night: { backgroundColor: colors.onNightSoft, borderColor: 'transparent' },
  nightSelected: { backgroundColor: colors.onNight },
  labelNight: { color: colors.onNight },
  labelNightSelected: { color: colors.night },
});
