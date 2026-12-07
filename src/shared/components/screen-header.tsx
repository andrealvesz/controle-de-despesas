import type { ReactNode } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { colors, fonts, radius, spacing, typography } from '@/shared/theme';

type Props = {
  title: string;
  /** Botão à direita do título (ex.: ocultar valores). */
  action?: ReactNode;
  /** Frase que apresenta o valor, ex.: "Hoje você tem". */
  label?: string;
  /** Valor principal. A tela passa o componente que sabe ocultá-lo. */
  value?: ReactNode;
  /** Complemento abaixo do valor: busca, nota, gráfico ou divisórias de mês. */
  children?: ReactNode;
};

/** Cabeçalho "Noite": cada aba abre com a própria resposta. */
export function ScreenHeader({ title, action, label, value, children }: Props) {
  return (
    <View style={styles.header}>
      <View style={styles.top}>
        <Text accessibilityRole="header" style={styles.title}>
          {title}
        </Text>
        {action}
      </View>
      {label ? <Text style={styles.label}>{label}</Text> : null}
      {value}
      {children}
    </View>
  );
}

/**
 * Faixa fixa atrás da barra de status. O cabeçalho rola junto com o conteúdo,
 * e sem ela o relógio (claro) ficaria sobre o fundo branco.
 */
export function StatusStrip() {
  const { top } = useSafeAreaInsets();
  return <View style={{ height: top, backgroundColor: colors.night }} />;
}

/** Nota curta sob o valor; `alert` é reservado para problema (estouro, atraso). */
export function HeaderNote({
  prefix,
  alert,
  children,
}: {
  prefix?: string;
  alert?: boolean;
  children: ReactNode;
}) {
  return (
    <View style={styles.note}>
      {prefix ? <Text style={styles.notePrefix}>{prefix}</Text> : null}
      <View style={[styles.chip, alert && styles.chipAlert]}>
        <Text style={[styles.chipText, alert && styles.chipTextAlert]}>{children}</Text>
      </View>
    </View>
  );
}

/** Estilo do valor principal, para o `MoneyText` passado em `value`. */
export const headerValueStyle = {
  fontFamily: fonts.extrabold,
  fontSize: 40,
  lineHeight: 46,
  color: colors.onNight,
} as const;

const styles = StyleSheet.create({
  header: {
    backgroundColor: colors.night,
    paddingHorizontal: spacing.md,
    paddingTop: spacing.xs,
  },
  top: {
    minHeight: 44,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.md,
  },
  title: { ...typography.bodyStrong, color: colors.onNight, flexShrink: 1 },
  label: { ...typography.body, color: colors.onNightMuted, marginTop: spacing.compact },
  note: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
    gap: spacing.sm,
    marginTop: spacing.sm,
  },
  notePrefix: { ...typography.body, color: colors.onNight },
  chip: {
    backgroundColor: colors.onNightSoft,
    borderRadius: radius.sm,
    paddingHorizontal: spacing.sm,
    paddingVertical: 2,
  },
  chipAlert: { backgroundColor: colors.surface },
  chipText: { ...typography.bodyStrong, color: colors.onNight },
  chipTextAlert: { color: colors.expense },
});
