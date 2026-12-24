import {
  type ImageStyle,
  StyleSheet,
  type TextStyle,
  useColorScheme,
  type ViewStyle,
} from 'react-native';

import { type Theme, themes } from './themes';

/**
 * Returns the active theme. The user's light/dark/system preference is applied
 * through `Appearance.setColorScheme` (see `appearance.ts`), so `useColorScheme`
 * already reflects it here and native UI (keyboard, dialogs) follows along.
 */
export function useTheme(): Theme {
  return useColorScheme() === 'dark' ? themes.dark : themes.light;
}

type NamedStyles = { readonly [key: string]: ViewStyle | TextStyle | ImageStyle };

/**
 * Creates a hook that returns themed styles. Styles are built once per theme
 * and cached, so re-renders never recreate StyleSheet objects.
 */
export function makeStyles<S extends NamedStyles>(factory: (theme: Theme) => S & NamedStyles) {
  const cache = new WeakMap<Theme, Readonly<S>>();
  return function useStyles(): Readonly<S> {
    const theme = useTheme();
    let styles = cache.get(theme);
    if (!styles) {
      styles = StyleSheet.create(factory(theme));
      cache.set(theme, styles);
    }
    return styles;
  };
}
