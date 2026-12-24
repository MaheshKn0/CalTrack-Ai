import * as SystemUI from 'expo-system-ui';
import { Appearance } from 'react-native';

import { type ThemePreference, useSettingsStore } from '@/store/settings-store';

import { themes } from './themes';

/**
 * The native window starts with the brand's dark launch colour (app.json
 * `backgroundColor`) so there is no white flash before the intro draws. The
 * themed root background is applied only once the intro has finished.
 */
let themedRootBackground = false;

function applyRootBackground() {
  if (!themedRootBackground) return;
  const scheme = Appearance.getColorScheme() === 'dark' ? 'dark' : 'light';
  // Root view background avoids flashes behind transitions and the keyboard.
  SystemUI.setBackgroundColorAsync(themes[scheme].colors.background).catch(() => undefined);
}

function applyPreference(preference: ThemePreference) {
  Appearance.setColorScheme(preference === 'system' ? 'unspecified' : preference);
  applyRootBackground();
}

let initialized = false;

/**
 * Applies the persisted light/dark preference before the first render and keeps
 * it in sync afterwards. Safe to call more than once.
 */
export function initAppearance() {
  if (initialized) return;
  initialized = true;

  applyPreference(useSettingsStore.getState().themePreference);
  useSettingsStore.subscribe((state, prev) => {
    if (state.themePreference !== prev.themePreference) applyPreference(state.themePreference);
  });
  // Keep the root background correct when following the system theme.
  Appearance.addChangeListener(applyRootBackground);
}

/** Switches the root view from the launch colour to the theme background. */
export function enableThemedRootBackground() {
  themedRootBackground = true;
  applyRootBackground();
}
