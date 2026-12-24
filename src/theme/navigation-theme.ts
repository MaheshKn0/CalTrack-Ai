import { DarkTheme, DefaultTheme, type Theme as NavigationTheme } from 'expo-router';

import { themes } from './themes';

function build(base: NavigationTheme, scheme: 'light' | 'dark'): NavigationTheme {
  const { colors } = themes[scheme];
  return {
    ...base,
    colors: {
      ...base.colors,
      primary: colors.primary,
      background: colors.background,
      card: colors.surface,
      text: colors.text,
      border: colors.border,
      notification: colors.danger,
    },
  };
}

/** React Navigation themes derived from the app's design tokens. */
export const navigationThemes = {
  light: build(DefaultTheme, 'light'),
  dark: build(DarkTheme, 'dark'),
} as const;
