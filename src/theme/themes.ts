import { type ColorTokens, darkColors, lightColors } from './colors';
import { layout, motion, radius, spacing } from './tokens';
import { fontFamily, fontWeights, typography } from './typography';

export type ColorSchemeName = 'light' | 'dark';

export interface Theme {
  scheme: ColorSchemeName;
  colors: ColorTokens;
  spacing: typeof spacing;
  radius: typeof radius;
  layout: typeof layout;
  motion: typeof motion;
  typography: typeof typography;
  fontFamily: string;
  fontWeights: typeof fontWeights;
  /** CSS `boxShadow` strings (supported natively on the New Architecture). */
  shadows: { card: string; floating: string };
}

const base = { spacing, radius, layout, motion, typography, fontFamily, fontWeights };

export const lightTheme: Theme = {
  ...base,
  scheme: 'light',
  colors: lightColors,
  shadows: {
    card: '0px 1px 2px rgba(16, 24, 40, 0.04), 0px 6px 18px rgba(16, 24, 40, 0.06)',
    floating: '0px 8px 20px rgba(4, 120, 87, 0.32)',
  },
};

// Dark mode relies on borders and surface contrast instead of shadows.
export const darkTheme: Theme = {
  ...base,
  scheme: 'dark',
  colors: darkColors,
  shadows: {
    card: 'none',
    floating: '0px 8px 22px rgba(52, 211, 153, 0.22)',
  },
};

export const themes: Record<ColorSchemeName, Theme> = { light: lightTheme, dark: darkTheme };
