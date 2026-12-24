import type { TextStyle } from 'react-native';

/**
 * Inter is embedded at build time by the expo-font config plugin as an Android
 * XML font family, so a single family name plus `fontWeight` selects the right file.
 */
export const fontFamily = 'Inter';

export const fontWeights = {
  regular: '400',
  medium: '500',
  semibold: '600',
  bold: '700',
} as const satisfies Record<string, TextStyle['fontWeight']>;

export type FontWeight = keyof typeof fontWeights;

type Variant = Required<Pick<TextStyle, 'fontSize' | 'lineHeight' | 'fontWeight'>> &
  Pick<TextStyle, 'letterSpacing' | 'textTransform' | 'fontVariant'>;

export const typography = {
  /** Hero numbers such as calories remaining. */
  metric: {
    fontSize: 40,
    lineHeight: 46,
    fontWeight: fontWeights.bold,
    letterSpacing: -1,
    fontVariant: ['tabular-nums'],
  },
  display: { fontSize: 32, lineHeight: 38, fontWeight: fontWeights.bold, letterSpacing: -0.8 },
  title1: { fontSize: 26, lineHeight: 32, fontWeight: fontWeights.bold, letterSpacing: -0.5 },
  title2: { fontSize: 21, lineHeight: 27, fontWeight: fontWeights.semibold, letterSpacing: -0.3 },
  title3: { fontSize: 17, lineHeight: 23, fontWeight: fontWeights.semibold, letterSpacing: -0.2 },
  body: { fontSize: 16, lineHeight: 23, fontWeight: fontWeights.regular },
  callout: { fontSize: 15, lineHeight: 21, fontWeight: fontWeights.medium },
  subhead: { fontSize: 14, lineHeight: 20, fontWeight: fontWeights.regular },
  footnote: { fontSize: 13, lineHeight: 18, fontWeight: fontWeights.regular },
  caption: { fontSize: 12, lineHeight: 16, fontWeight: fontWeights.medium },
  overline: {
    fontSize: 11,
    lineHeight: 14,
    fontWeight: fontWeights.semibold,
    letterSpacing: 0.8,
    textTransform: 'uppercase',
  },
} as const satisfies Record<string, Variant>;

export type TypographyVariant = keyof typeof typography;
