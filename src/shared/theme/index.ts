import type { TextStyle, ViewStyle } from 'react-native';

// Tokens "Azul-noite" (ver docs/plans/redesign-visual.md).
// Mude os valores no design system e aqui juntos.

export const colors = {
  background: '#FFFFFF',
  surface: '#FFFFFF',
  surfaceMuted: '#ECEEF4',
  border: '#E7E8EC',
  borderStrong: '#7F8394',
  ink: '#1C1E26',
  inkMuted: '#5B5F6E',
  /** "Ação": botões, seleção e valores realizados. */
  primary: '#35508F',
  onPrimary: '#FFFFFF',
  primarySoft: '#E8ECF6',
  onPrimarySoft: '#25335C',
  /** "Noite": fundo do cabeçalho. */
  night: '#25335C',
  onNight: '#FFFFFF',
  onNightMuted: 'rgba(255,255,255,0.82)',
  onNightSoft: 'rgba(255,255,255,0.13)',
  onNightPlaceholder: 'rgba(255,255,255,0.45)',
  /** Barras de dias futuros. */
  forecast: '#8393BD',
  /** Fundo da barra de abas. */
  tabBar: '#1A2238',
  income: '#0A7A50',
  incomeSoft: '#E4F3ED',
  /** "Atraso": atraso, estouro e erro. Despesa comum usa `ink`. */
  expense: '#C22F2F',
  expenseSoft: '#FBE9E9',
  transfer: '#5B5F6E',
  transferSoft: '#ECEEF4',
  warning: '#8A4B08',
  warningSoft: '#FEF0C7',
  focus: '#35508F',
} as const;

/** space-1 … space-6 do design system (4, 8, 12, 16, 24, 32). */
export const spacing = { xs: 4, sm: 8, compact: 12, md: 16, lg: 24, xl: 32 } as const;

export const radius = { sm: 6, md: 8, lg: 12, pill: 999 } as const;

/**
 * Archivo. Cada peso é uma família própria: use `fontFamily`, nunca `fontWeight`
 * (no Android o peso numérico faz voltar para a fonte do sistema).
 */
export const fonts = {
  regular: 'Archivo_400Regular',
  semibold: 'Archivo_600SemiBold',
  extrabold: 'Archivo_800ExtraBold',
} as const;

export const typography = {
  display: { fontSize: 32, lineHeight: 38, fontFamily: fonts.extrabold },
  title: { fontSize: 20, lineHeight: 26, fontFamily: fonts.extrabold },
  heading: { fontSize: 16, lineHeight: 22, fontFamily: fonts.extrabold },
  body: { fontSize: 15, lineHeight: 22, fontFamily: fonts.regular },
  bodyStrong: { fontSize: 15, lineHeight: 22, fontFamily: fonts.semibold },
  caption: { fontSize: 13, lineHeight: 18, fontFamily: fonts.regular },
  label: { fontSize: 13, lineHeight: 16, fontFamily: fonts.semibold },
} as const satisfies Record<string, TextStyle>;

/** Campos de texto: sem `lineHeight`, que no iOS empurra e corta o texto. */
export const inputText: TextStyle = { fontSize: 15, fontFamily: fonts.regular };

/** Menor área de toque de um botão ou link. */
export const touchTarget = 44;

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
