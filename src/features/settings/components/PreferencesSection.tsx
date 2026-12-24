import { View } from 'react-native';

import {
  AppText,
  Card,
  SectionHeader,
  SegmentedControl,
  type SegmentOption,
  SwitchRow,
} from '@/components/common';
import { type ThemePreference, useSettingsStore } from '@/store/settings-store';
import { makeStyles } from '@/theme';

const THEME_OPTIONS: readonly SegmentOption<ThemePreference>[] = [
  { value: 'system', label: 'System' },
  { value: 'light', label: 'Light' },
  { value: 'dark', label: 'Dark' },
];

/** App-level preferences: theme and haptics. Changes apply and persist immediately. */
export function PreferencesSection() {
  const styles = useStyles();
  const themePreference = useSettingsStore((s) => s.themePreference);
  const hapticsEnabled = useSettingsStore((s) => s.hapticsEnabled);
  const setThemePreference = useSettingsStore((s) => s.setThemePreference);
  const setHapticsEnabled = useSettingsStore((s) => s.setHapticsEnabled);

  return (
    <View style={styles.section}>
      <SectionHeader title="Preferences" />
      <Card style={styles.card}>
        <View style={styles.field}>
          <AppText variant="footnote" weight="medium" color="textSecondary">
            Appearance
          </AppText>
          <SegmentedControl
            testID="settings-theme"
            accessibilityLabel="Appearance"
            options={THEME_OPTIONS}
            value={themePreference}
            onChange={setThemePreference}
          />
        </View>
        <SwitchRow
          testID="settings-haptics"
          label="Haptic feedback"
          description="Subtle vibrations on taps and selections"
          value={hapticsEnabled}
          onValueChange={setHapticsEnabled}
        />
      </Card>
    </View>
  );
}

const useStyles = makeStyles((t) => ({
  section: { gap: t.spacing.md },
  card: { gap: t.spacing.xl },
  field: { gap: t.spacing.xs + t.spacing.xxs },
}));
