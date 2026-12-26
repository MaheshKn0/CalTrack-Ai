import { useIsFocused, useRouter } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import Footprints from 'lucide-react-native/icons/footprints';
import { useState } from 'react';
import { View } from 'react-native';

import { Card, ListRow, NumberPromptModal, Screen, Skeleton } from '@/components/common';
import { ActivityCard } from '@/components/dashboard/ActivityCard';
import { HomeHero } from '@/components/dashboard/HomeHero';
import { MacroCard } from '@/components/dashboard/MacroCard';
import { SectionTitle } from '@/components/dashboard/SectionTitle';
import { DayMeals } from '@/components/food/DayMeals';
import { useActivity, useChangeWater, useSetSteps, useWeights } from '@/features/activity/queries';
import { syncSteps, useStepSyncStore } from '@/features/activity/step-sync';
import { useDaySummary } from '@/features/food-diary/queries';
import { estimateStepCalories } from '@/features/nutrition/engine';
import { useDailyTargets } from '@/features/nutrition/use-daily-targets';
import { useProfile } from '@/features/profile';
import { useStreak } from '@/features/streak/use-streak';
import { haptics } from '@/services/haptics';
import { showToast } from '@/services/toast';
import { useSettingsStore } from '@/store/settings-store';
import { makeStyles } from '@/theme';
import { todayKey } from '@/utils/date';
import { formatInteger } from '@/utils/format';

const timeFormatter = new Intl.DateTimeFormat('en-IN', { hour: 'numeric', minute: '2-digit' });

export default function HomeScreen() {
  const styles = useStyles();
  const router = useRouter();
  const profile = useProfile();
  const resolved = useDailyTargets();
  const date = todayKey();
  const day = useDaySummary(date);
  const activity = useActivity(date);
  const weights = useWeights();
  const streak = useStreak(resolved?.targets);
  const setSteps = useSetSteps();
  const changeWater = useChangeWater();
  const [editingSteps, setEditingSteps] = useState(false);
  const stepsSource = useSettingsStore((s) => s.stepsSource);
  const stepSync = useStepSyncStore();
  const autoSteps = stepsSource === 'health-connect';
  const focused = useIsFocused();

  if (!profile || !resolved) return null;

  const steps = activity.data?.steps ?? 0;
  const burned = estimateStepCalories(steps, profile.weightKg);
  const stepsCaption = !autoSteps
    ? 'tap to edit'
    : stepSync.status === 'syncing'
      ? 'syncing…'
      : stepSync.status === 'no-permission' || stepSync.status === 'error'
        ? 'sync failed, tap to retry'
        : stepSync.lastSyncedAt
          ? `synced ${timeFormatter.format(new Date(stepSync.lastSyncedAt))}`
          : 'Health Connect';

  const onStepsPress = async () => {
    if (!autoSteps) {
      setEditingSteps(true);
      return;
    }
    const synced = await syncSteps({ days: 1 });
    if (synced != null) {
      haptics.success();
      showToast(`${formatInteger(synced)} steps today`);
    } else if (useStepSyncStore.getState().status === 'no-permission') {
      router.push('/settings/steps');
    }
  };

  const weightLogs = weights.data ?? [];
  const firstWeight = weightLogs[weightLogs.length - 1];
  const weightChange =
    firstWeight && weightLogs.length > 1 ? profile.weightKg - firstWeight.weightKg : null;

  return (
    <Screen testID="home-screen">
      {/* Light status bar icons over the dark hero, only while Home is visible. */}
      {focused ? <StatusBar style="light" /> : null}
      <HomeHero
        streak={streak}
        consumed={day.data?.totals.calories ?? 0}
        target={resolved.targets.calories}
        burned={burned}
      />

      {day.data ? (
        <MacroCard totals={day.data.totals} targets={resolved.targets} />
      ) : (
        <Card style={styles.skeleton}>
          <Skeleton width="70%" />
          <Skeleton width="50%" />
        </Card>
      )}

      <View style={styles.section}>
        <SectionTitle
          title="Today's meals"
          meta={
            day.data?.entries.length
              ? `${day.data.entries.length} item${day.data.entries.length === 1 ? '' : 's'} · ${formatInteger(day.data.totals.calories)} kcal`
              : 'Nothing logged yet'
          }
        />
        {day.data ? <DayMeals date={date} summary={day.data} /> : <Skeleton height={80} />}
      </View>

      <View style={styles.section}>
        <SectionTitle
          title="Daily activity"
          meta={`${Math.round(Math.min(steps / Math.max(1, profile.dailyStepsMin), 9.99) * 100)}% of steps goal`}
        />
        <ActivityCard
          steps={steps}
          stepsGoal={profile.dailyStepsMin}
          stepsCaption={stepsCaption}
          burned={burned}
          waterMl={activity.data?.waterMl ?? 0}
          waterGoalMl={resolved.waterGoalMl}
          weightKg={profile.weightKg}
          weightChangeKg={weightChange}
          onEditSteps={onStepsPress}
          onChangeWater={(deltaMl) => changeWater.mutate({ date, deltaMl })}
          onOpenWeight={() => router.push('/weight')}
        />
        {!autoSteps ? (
          <Card padding="sm">
            <ListRow
              icon={Footprints}
              tone="steps"
              title="Track steps automatically"
              subtitle="Connect Health Connect, no typing needed"
              onPress={() => router.push('/settings/steps')}
              testID="home-connect-steps"
            />
          </Card>
        ) : null}
      </View>

      <NumberPromptModal
        visible={editingSteps}
        title="Steps today"
        label="Steps"
        suffix="steps"
        initialValue={steps}
        max={100000}
        onCancel={() => setEditingSteps(false)}
        onSubmit={(value) => {
          setSteps.mutate({ date, steps: value });
          setEditingSteps(false);
        }}
      />
    </Screen>
  );
}

const useStyles = makeStyles((t) => ({
  section: { gap: t.spacing.md },
  skeleton: { gap: t.spacing.md },
}));
