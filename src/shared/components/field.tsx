import { useState } from 'react';
import { StyleSheet, Text, TextInput, View, type TextInputProps } from 'react-native';
import { colors, inputText, radius, spacing, typography } from '@/shared/theme';

type Props = TextInputProps & { label: string; error?: string };

export function Field({ label, error, style, onFocus, onBlur, ...rest }: Props) {
  const [focused, setFocused] = useState(false);
  return (
    <View style={styles.wrapper}>
      <Text style={styles.label}>{label}</Text>
      <TextInput
        placeholderTextColor={colors.inkMuted}
        accessibilityLabel={label}
        style={[styles.input, focused && styles.inputFocused, !!error && styles.inputError, style]}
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
  error: { ...typography.caption, color: colors.expense },
});
