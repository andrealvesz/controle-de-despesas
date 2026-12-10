import type { ReactNode } from 'react';
import { StyleSheet, Text, TextInput, View, type TextInputProps } from 'react-native';
import { colors, fonts, spacing, typography } from '@/shared/theme';

/** Topo "Noite" dos formulários: o que se está registrando e o dado principal. */
export function FormTop({ children }: { children: ReactNode }) {
  return <View style={styles.top}>{children}</View>;
}

type HeroFieldProps = TextInputProps & {
  label: string;
  /** Texto fixo antes do que se digita, ex.: "R$". */
  prefix?: string;
};

/** O texto em destaque tem 40 pt; acima disso não caberia na caixa de 64. */
const MAX_SCALE = 1.2;

/**
 * Campo em destaque, para usar dentro do `FormTop`.
 * O que se vê é um `Text`; o `TextInput` transparente por cima só recebe a digitação.
 * Desenhado pelo próprio campo, o texto grande aparecia cortado no iOS.
 */
export function HeroField({ label, prefix, value, placeholder, ...rest }: HeroFieldProps) {
  const size = !prefix && styles.textSmall;
  return (
    <View>
      <Text style={styles.label}>{label}</Text>
      <View style={styles.row}>
        {prefix ? (
          <Text maxFontSizeMultiplier={MAX_SCALE} style={styles.prefix}>
            {prefix}
          </Text>
        ) : null}
        <View style={styles.box}>
          <Text
            // O leitor de tela lê o campo; este texto é só o desenho dele.
            accessibilityElementsHidden
            importantForAccessibility="no"
            numberOfLines={1}
            maxFontSizeMultiplier={MAX_SCALE}
            ellipsizeMode="head"
            style={[styles.text, size, !value && styles.placeholder]}
          >
            {value || placeholder}
          </Text>
          <TextInput
            accessibilityLabel={label}
            maxFontSizeMultiplier={MAX_SCALE}
            accessibilityHint={placeholder}
            selectionColor={colors.onNight}
            value={value}
            style={[styles.input, size]}
            {...rest}
          />
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  top: {
    backgroundColor: colors.night,
    paddingHorizontal: spacing.md,
    paddingTop: spacing.sm,
    paddingBottom: spacing.md,
    gap: spacing.md,
  },
  label: { ...typography.body, color: colors.onNightMuted },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    borderBottomWidth: 1,
    borderBottomColor: colors.onNightSoft,
  },
  prefix: { ...typography.title, color: colors.onNightMuted },
  box: { flex: 1, height: 64, justifyContent: 'center' },
  // Sem lineHeight, que desalinha o texto dentro do campo.
  text: { fontFamily: fonts.extrabold, fontSize: 40, color: colors.onNight },
  placeholder: { color: colors.onNightPlaceholder },
  input: {
    ...StyleSheet.absoluteFill,
    padding: 0,
    fontFamily: fonts.extrabold,
    fontSize: 40,
    color: 'transparent',
  },
  // Texto (um nome) não pede o tamanho de um valor.
  textSmall: { fontSize: 28 },
});
