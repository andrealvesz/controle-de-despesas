import type { TextStyle, ViewStyle } from 'react-native';

// Espelho dos tokens do design system "Controle de Despesas" (nomes em camelCase).
// Mude os valores no design system e aqui juntos.

export const colors = {
  background: '#F4F7F6',
  surface: '#FFFFFF',
  surfaceMuted: '#EAF0EE',
  border: '#DFE7E4',
  borderStrong: '#7A8B85',
  ink: '#12201D',
  inkMuted: '#55655F',
  primary: '#0B6B5F',
  onPrimary: '#FFFFFF',
  primarySoft: '#DCF3EE',
  onPrimarySoft: '#08493F',
  income: '#12713A',
  incomeSoft: '#E3F5EA',
  expense: '#B42318',
  expenseSoft: '#FDE8E6',
  transfer: '#1D4ED8',
  transferSoft: '#E6EDFD',
  warning: '#8A4B08',
  warningSoft: '#FEF0C7',
  focus: '#0B6B5F',
} as const;

/** space-1 … space-6 do design system (4, 8, 12, 16, 24, 32). */
export const spacing = { xs: 4, sm: 8, compact: 12, md: 16, lg: 24, xl: 32 } as const;

export const radius = { sm: 8, md: 12, lg: 20, pill: 999 } as const;

export const typography = {
  display: { fontSize: 32, lineHeight: 38, fontWeight: '800' },
  title: { fontSize: 20, lineHeight: 26, fontWeight: '700' },
  heading: { fontSize: 16, lineHeight: 22, fontWeight: '700' },
  body: { fontSize: 15, lineHeight: 22, fontWeight: '400' },
  bodyStrong: { fontSize: 15, lineHeight: 22, fontWeight: '600' },
  caption: { fontSize: 13, lineHeight: 18, fontWeight: '400' },
  label: { fontSize: 13, lineHeight: 16, fontWeight: '600' },
} as const satisfies Record<string, TextStyle>;

/** Algarismos tabulares: use em todo valor monetário para alinhar colunas. */
export const tabularNums: TextStyle = { fontVariant: ['tabular-nums'] };

/** shadow-card do design system. */
export const shadowCard: ViewStyle = {
  shadowColor: colors.ink,
  shadowOpacity: 0.06,
  shadowRadius: 8,
  shadowOffset: { width: 0, height: 2 },
  elevation: 1,
};

export const ACCOUNT_COLORS = ['#0F766E', '#1D4ED8', '#7C3AED', '#B45309', '#BE123C', '#374151'];
