import type { LucideIcon } from 'lucide-react-native';
import Moon from 'lucide-react-native/icons/moon';
import Smartphone from 'lucide-react-native/icons/smartphone';
import Sun from 'lucide-react-native/icons/sun';
import Vibrate from 'lucide-react-native/icons/vibrate';
import { Switch, View } from 'react-native';

import { AppText, Card, PressableScale } from '@/components/common';
import { SectionTitle } from '@/components/dashboard/SectionTitle';
import { BRAND_COLORS as C } from '@/constants/brand-mark';
import { haptics } from '@/services/haptics';
import { type ThemePreference, useSettingsStore } from '@/store/settings-store';
import { makeStyles, useTheme } from '@/theme';

const THEMES: { value: ThemePreference; label: string; icon: LucideIcon }[] = [
  { value: 'light', label: 'Light', icon: Sun },
  { value: 'dark', label: 'Dark', icon: Moon },
  { value: 'system', label: 'System', icon: Smartphone },
];

/** App-level preferences: theme and haptics. Changes apply and persist immediately. */
export function PreferencesSection() {
  const styles = useStyles();
  const { colors, scheme } = useTheme();
  const themePreference = useSettingsStore((s) => s.themePreference);
  const hapticsEnabled = useSettingsStore((s) => s.hapticsEnabled);
  const setThemePreference = useSettingsStore((s) => s.setThemePreference);
  const setHapticsEnabled = useSettingsStore((s) => s.setHapticsEnabled);
  const accent = scheme === 'dark' ? C.lime : C.wordmarkAccent;

  return (
    <View style={styles.section}>
      <SectionTitle title="Preferences" />
      <Card style={styles.card}>
        <AppText variant="footnote" weight="semibold" color="textSecondary">
          Appearance
        </AppText>
        <View style={styles.themes} accessibilityRole="radiogroup" accessibilityLabel="Appearance">
          {THEMES.map(({ value, label, icon: Icon }) => {
            const selected = value === themePreference;
            return (
              <PressableScale
                key={value}
                onPress={() => {
                  if (selected) return;
                  haptics.selection();
                  setThemePreference(value);
                }}
                activeScale={0.96}
                accessibilityRole="radio"
                accessibilityState={{ checked: selected }}
                accessibilityLabel={`${label} theme`}
                style={[styles.theme, selected && styles.themeSelected]}
                testID={`settings-theme-${value}`}
              >
                <View style={[styles.themeIcon, selected && styles.themeIconSelected]}>
                  <Icon
                    size={20}
                    color={selected ? C.ink : colors.textSecondary}
                    strokeWidth={2.3}
                  />
                </View>
                <AppText
                  variant="footnote"
                  weight={selected ? 'bold' : 'medium'}
                  style={selected ? { color: accent } : undefined}
                >
                  {label}
                </AppText>
              </PressableScale>
            );
          })}
        </View>

        <View style={styles.divider} />

        <View style={styles.row}>
          <View style={styles.rowIcon}>
            <Vibrate size={18} color={accent} strokeWidth={2.3} />
          </View>
          <View style={styles.rowText}>
            <AppText variant="callout" weight="semibold">
              Haptic feedback
            </AppText>
            <AppText variant="footnote" color="textSecondary">
              Light vibrations on taps and selections
            </AppText>
          </View>
          <Switch
            testID="settings-haptics"
            accessibilityLabel="Haptic feedback"
            value={hapticsEnabled}
            onValueChange={(next) => {
              setHapticsEnabled(next);
              if (next) haptics.selection();
            }}
            trackColor={{ false: colors.borderStrong, true: C.green }}
            thumbColor={hapticsEnabled ? C.lime : colors.surface}
          />
        </View>
      </Card>
    </View>
  );
}

const useStyles = makeStyles((t) => ({
  section: { gap: t.spacing.md },
  card: { gap: t.spacing.md },
  themes: { flexDirection: 'row', gap: t.spacing.sm },
  theme: {
    flex: 1,
    alignItems: 'center',
    gap: t.spacing.sm,
    paddingVertical: t.spacing.md,
    borderRadius: t.radius.lg,
    borderWidth: 2,
    borderColor: 'transparent',
    backgroundColor: t.colors.surfaceMuted,
  },
  themeSelected: {
    borderColor: C.green,
    backgroundColor: t.scheme === 'dark' ? 'rgba(20, 184, 106, 0.12)' : '#F1FBF5',
  },
  themeIcon: {
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: t.colors.surface,
  },
  themeIconSelected: { backgroundColor: C.lime },
  divider: { height: 1, backgroundColor: t.colors.border },
  row: { flexDirection: 'row', alignItems: 'center', gap: t.spacing.md },
  rowIcon: {
    width: 36,
    height: 36,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: t.scheme === 'dark' ? 'rgba(198, 244, 50, 0.12)' : 'rgba(20, 184, 106, 0.12)',
  },
  rowText: { flex: 1, gap: t.spacing.xxs },
}));
