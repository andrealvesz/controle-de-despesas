import { useState, type ReactNode } from 'react';
import { StyleSheet, Text, TextInput, View, type TextInputProps } from 'react-native';
import { colors, inputText, radius, spacing, typography } from '@/shared/theme';

type Props = TextInputProps & {
  label: string;
  error?: string;
  /** Botão desenhado dentro do campo, à direita. */
  trailing?: ReactNode;
};

export function Field({ label, error, trailing, style, onFocus, onBlur, ...rest }: Props) {
  const [focused, setFocused] = useState(false);
  return (
    <View style={styles.wrapper}>
      <Text style={styles.label}>{label}</Text>
      <View>
        <TextInput
          placeholderTextColor={colors.inkMuted}
          accessibilityLabel={label}
          style={[
            styles.input,
            focused && styles.inputFocused,
            !!error && styles.inputError,
            !!trailing && styles.inputWithTrailing,
            style,
          ]}
          onFocus={(e) => {
            setFocused(true);
            onFocus?.(e);
          }}
          onBlur={(e) => {
            setFocused(false);
            onBlur?.(e);
          }}
          {...rest}
        />
        {trailing ? <View style={styles.trailing}>{trailing}</View> : null}
      </View>
      {error ? <Text style={styles.error}>{error}</Text> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: { gap: spacing.xs },
  label: { ...typography.label, color: colors.inkMuted },
  input: {
    ...inputText,
    minHeight: 48,
    paddingVertical: spacing.compact,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.borderStrong,
    borderRadius: radius.md,
    paddingHorizontal: spacing.compact,
    color: colors.ink,
  },
  inputFocused: { borderColor: colors.focus, borderWidth: 2 },
  inputError: { borderColor: colors.expense, borderWidth: 2 },
  inputWithTrailing: { paddingRight: 52 },
  trailing: { position: 'absolute', right: 2, top: 0, bottom: 0, justifyContent: 'center' },
  error: { ...typography.caption, color: colors.expense },
});
