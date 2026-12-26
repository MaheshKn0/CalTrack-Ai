import Constants from 'expo-constants';
import { useIsFocused, useRouter } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import Flame from 'lucide-react-native/icons/flame';
import Footprints from 'lucide-react-native/icons/footprints';
import Pencil from 'lucide-react-native/icons/pencil';
import Scale from 'lucide-react-native/icons/scale';
import ShieldCheck from 'lucide-react-native/icons/shield-check';
import Target from 'lucide-react-native/icons/target';
import { Text, View } from 'react-native';

import { HeroPanel, ON_DARK } from '@/components/brand/HeroPanel';
import { AppText, BrandLockup, Card, ListRow, PressableScale, Screen } from '@/components/common';
import { SectionTitle } from '@/components/dashboard/SectionTitle';
import { BRAND_COLORS as C } from '@/constants/brand-mark';
import { useStepSyncStore } from '@/features/activity/step-sync';
import { useDailyTargets } from '@/features/nutrition/use-daily-targets';
import { getActivityLabel, getGenderLabel, getGoalLabel, useProfile } from '@/features/profile';
import { PreferencesSection } from '@/features/settings/components/PreferencesSection';
import { useSettingsStore } from '@/store/settings-store';
import { fontFamily, makeStyles, useTheme } from '@/theme';
import { formatCompact, formatDecimal, formatInteger } from '@/utils/format';

export default function ProfileScreen() {
  const styles = useStyles();
  const { scheme } = useTheme();
  const router = useRouter();
  const focused = useIsFocused();
  const profile = useProfile();
  const resolved = useDailyTargets();
  const stepsSource = useSettingsStore((s) => s.stepsSource);
  const lastSynced = useStepSyncStore((s) => s.lastSyncedAt);
  const accent = scheme === 'dark' ? C.lime : C.wordmarkAccent;

  // The tabs are only reachable once a profile exists (see the root layout guard).
  if (!profile || !resolved) return null;
  const bmi = profile.weightKg / (profile.heightCm / 100) ** 2;
  const openGoal = () => router.push('/settings/goal');

  return (
    <Screen testID="profile-screen">
      {focused ? <StatusBar style="light" /> : null}
      <HeroPanel glow={{ x: 0.15, y: 0 }}>
        <View style={styles.heroHeader}>
          <View style={styles.titleBlock}>
            <Text style={styles.title} accessibilityRole="header" maxFontSizeMultiplier={1.3}>
              Profile
            </Text>
            <Text style={styles.subtitle} maxFontSizeMultiplier={1.3}>
              {profile.age} yrs · {getGenderLabel(profile.gender)} ·{' '}
              {getActivityLabel(profile.activityLevel)}
            </Text>
          </View>
          <PressableScale
            onPress={openGoal}
            activeScale={0.9}
            accessibilityRole="button"
            accessibilityLabel="Edit goal and body details"
            style={styles.editButton}
            testID="profile-edit"
          >
            <Pencil size={18} color={C.ink} strokeWidth={2.5} />
          </PressableScale>
        </View>

        <View style={styles.stats}>
          <Stat value={formatDecimal(profile.weightKg)} unit="kg" label="Weight" />
          <Stat value={formatDecimal(profile.heightCm)} unit="cm" label="Height" />
          <Stat value={formatDecimal(bmi)} label="BMI" />
          <Stat value={`${formatCompact(profile.dailyStepsMin)}+`} label="Steps goal" />
        </View>

        <View
          style={styles.goalCard}
          accessible
          accessibilityLabel={`Goal: ${getGoalLabel(profile.goal)}`}
        >
          <Text style={styles.goalLabel}>YOUR GOAL</Text>
          <Text style={styles.goal} maxFontSizeMultiplier={1.3}>
            🎯 {getGoalLabel(profile.goal)}
          </Text>
          <View style={styles.planRow}>
            <View style={styles.planPill}>
              <Flame size={14} color={C.ink} />
              <Text style={styles.planPillText}>
                {formatInteger(resolved.targets.calories)} kcal
              </Text>
            </View>
            <Text style={styles.planText}>
              {resolved.targets.protein} g protein · {resolved.targets.fiber} g fiber
              {resolved.isCustom ? ' · custom' : ''}
            </Text>
          </View>
        </View>
      </HeroPanel>

      <View style={styles.section}>
        <SectionTitle title="Your plan" />
        <Card padding="sm" style={styles.list}>
          <ListRow
            icon={Target}
            title="Goal & body"
            subtitle={getGoalLabel(profile.goal)}
            onPress={openGoal}
            testID="profile-goal"
          />
          <ListRow
            icon={Flame}
            tone="calories"
            title="Daily targets"
            subtitle={`${formatInteger(resolved.targets.calories)} kcal · ${resolved.targets.protein} g protein${resolved.isCustom ? ' · custom' : ''}`}
            onPress={() => router.push('/targets')}
            testID="profile-targets"
          />
          <ListRow
            icon={Scale}
            tone="water"
            title="Weight log"
            subtitle={`${formatDecimal(profile.weightKg)} kg · track your progress`}
            onPress={() => router.push('/weight')}
            testID="profile-weight"
          />
          <ListRow
            icon={Footprints}
            tone="steps"
            title="Step tracking"
            subtitle={
              stepsSource === 'health-connect'
                ? `Automatic via Health Connect${lastSynced ? ' · synced' : ''}`
                : 'Manual · connect Health Connect'
            }
            onPress={() => router.push('/settings/steps')}
            testID="profile-steps"
          />
        </Card>
      </View>

      <PreferencesSection />

      <View style={styles.about}>
        <BrandLockup size={40} showTagline={false} />
        <View style={styles.privacy}>
          <ShieldCheck size={14} color={accent} />
          <AppText variant="footnote" color="textSecondary">
            All your data stays on this device
          </AppText>
        </View>
        <AppText variant="caption" color="textTertiary">
          Version {Constants.expoConfig?.version ?? ''}
        </AppText>
      </View>
    </Screen>
  );
}

function Stat({ value, unit, label }: { value: string; unit?: string; label: string }) {
  const styles = useStyles();
  return (
    <View
      style={styles.stat}
      accessible
      accessibilityLabel={`${label} ${value}${unit ? ` ${unit}` : ''}`}
    >
      <Text style={styles.statValue} maxFontSizeMultiplier={1.2}>
        {value}
        {unit ? <Text style={styles.statUnit}> {unit}</Text> : null}
      </Text>
      <Text style={styles.statLabel} maxFontSizeMultiplier={1.2}>
        {label}
      </Text>
    </View>
  );
}

const useStyles = makeStyles((t) => ({
  heroHeader: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    justifyContent: 'space-between',
    gap: t.spacing.md,
  },
  titleBlock: { flex: 1, gap: t.spacing.xxs },
  title: {
    fontFamily: 'Sora',
    fontSize: 30,
    fontWeight: '800',
    letterSpacing: -0.8,
    color: ON_DARK.primary,
  },
  subtitle: { fontFamily, fontSize: 14, color: ON_DARK.secondary },
  editButton: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: C.lime,
    alignItems: 'center',
    justifyContent: 'center',
  },
  stats: { flexDirection: 'row', gap: t.spacing.sm },
  stat: {
    flex: 1,
    alignItems: 'center',
    gap: 2,
    paddingVertical: t.spacing.md,
    borderRadius: t.radius.lg,
    backgroundColor: 'rgba(255, 255, 255, 0.06)',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.08)',
  },
  statValue: {
    fontFamily,
    fontSize: 17,
    fontWeight: '700',
    color: ON_DARK.primary,
    fontVariant: ['tabular-nums'],
  },
  statUnit: { fontSize: 11, fontWeight: '500', color: ON_DARK.secondary },
  statLabel: { fontFamily, fontSize: 11, color: ON_DARK.secondary },
  goalCard: {
    gap: t.spacing.sm,
    padding: t.spacing.lg,
    borderRadius: t.radius.lg,
    backgroundColor: 'rgba(255, 255, 255, 0.05)',
    borderWidth: 1,
    borderColor: 'rgba(198, 244, 50, 0.25)',
  },
  goalLabel: {
    fontFamily,
    fontSize: 11,
    fontWeight: '600',
    letterSpacing: 0.8,
    color: ON_DARK.secondary,
  },
  goal: { fontFamily: 'Sora', fontSize: 18, fontWeight: '800', color: C.lime },
  planRow: { flexDirection: 'row', alignItems: 'center', gap: t.spacing.sm, flexWrap: 'wrap' },
  planPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: t.spacing.md,
    paddingVertical: t.spacing.xs,
    borderRadius: t.radius.pill,
    backgroundColor: C.lime,
  },
  planPillText: { fontFamily, fontSize: 13, fontWeight: '700', color: C.ink },
  planText: { fontFamily, fontSize: 13, color: ON_DARK.secondary },
  section: { gap: t.spacing.md },
  list: { paddingVertical: t.spacing.xs },
  about: { alignItems: 'center', gap: t.spacing.sm, paddingVertical: t.spacing.md },
  privacy: { flexDirection: 'row', alignItems: 'center', gap: t.spacing.xs },
}));
