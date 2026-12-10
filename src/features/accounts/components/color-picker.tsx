import { Ionicons } from '@expo/vector-icons';
import { Pressable, StyleSheet, View } from 'react-native';
import { ACCOUNT_COLORS, colors, spacing } from '@/shared/theme';

const NAMES = ['Verde-azulado', 'Azul', 'Roxo', 'Laranja', 'Vermelho', 'Cinza'];

type Props = { value: string; onChange: (color: string) => void };

/** Amostras de cor. Uma cor salva fora da lista continua aparecendo e selecionada. */
export function ColorPicker({ value, onChange }: Props) {
  const options = ACCOUNT_COLORS.includes(value) ? ACCOUNT_COLORS : [...ACCOUNT_COLORS, value];
  return (
    <View style={styles.row}>
      {options.map((color, index) => (
        <Pressable
          key={color}
          accessibilityRole="button"
          accessibilityLabel={NAMES[index] ?? 'Cor atual'}
          accessibilityState={{ selected: color === value }}
          onPress={() => onChange(color)}
          style={[styles.ring, color === value && { borderColor: color }]}
        >
          <View style={[styles.swatch, { backgroundColor: color }]}>
            {color === value ? (
              <Ionicons name="checkmark" size={20} color={colors.onPrimary} />
            ) : null}
          </View>
        </Pressable>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm },
  ring: {
    width: 48,
    height: 48,
    borderRadius: 24,
    borderWidth: 2,
    borderColor: 'transparent',
    alignItems: 'center',
    justifyContent: 'center',
  },
  swatch: {
    width: 38,
    height: 38,
    borderRadius: 19,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
