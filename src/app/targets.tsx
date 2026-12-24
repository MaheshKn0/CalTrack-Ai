import { useState } from 'react';
import { View } from 'react-native';

import { AppText, Button, Card, NumberField, Screen, SwitchRow } from '@/components/common';
import { useTargetsStore } from '@/features/nutrition/targets.store';
import { useDailyTargets } from '@/features/nutrition/use-daily-targets';
import { getActivityLabel, getGoalLabel, useProfile } from '@/features/profile';
import { haptics } from '@/services/haptics';
import { showToast } from '@/services/toast';
import { makeStyles } from '@/theme';
import type { DailyTargets } from '@/types/nutrition';
import { formatInteger } from '@/utils/format';

const FIELDS: { key: keyof DailyTargets; label: string; suffix: string; max: number }[] = [
  { key: 'calories', label: 'Calories', suffix: 'kcal', max: 6000 },
  { key: 'protein', label: 'Protein', suffix: 'g', max: 400 },
  { key: 'carbs', label: 'Carbs', suffix: 'g', max: 800 },
  { key: 'fat', label: 'Fat', suffix: 'g', max: 300 },
  { key: 'fiber', label: 'Fiber', suffix: 'g', max: 100 },
];

export default function TargetsScreen() {
  const styles = useStyles();
  const profile = useProfile();
  const resolved = useDailyTargets();
  const setCustomTargets = useTargetsStore((s) => s.setCustomTargets);
  const resetToAuto = useTargetsStore((s) => s.resetToAutoTargets);
  const [custom, setCustom] = useState<boolean>(resolved?.isCustom ?? false);
  const [values, setValues] = useState<DailyTargets>(resolved?.targets ?? { calories: 2000, protein: 100, carbs: 250, fat: 60, fiber: 28 });

  if (!profile || !resolved) return null;
  const { recommended } = resolved;
  const valid = FIELDS.every(({ key, max }) => Number.isFinite(values[key]) && values[key] > 0 && values[key] <= max);
  const macroKcal = values.protein * 4 + values.carbs * 4 + values.fat * 9;

  const save = () => {
    if (custom) setCustomTargets(values);
    else resetToAuto();
    haptics.success();
    showToast('Targets saved');
  };

  return (
    <Screen
      topInset={false}
      bottomInset
      testID="targets-screen"
      footer={<Button label="Save targets" onPress={save} disabled={custom && !valid} fullWidth testID="targets-save" />}
    >
      <Card style={styles.card}>
        <AppText variant="title3">How your targets are calculated</AppText>
        <Row label="BMR (Mifflin-St Jeor)" value={`${formatInteger(recommended.bmr)} kcal`} />
        <Row
          label={`Activity: ${getActivityLabel(profile.activityLevel)} × ${recommended.activityFactor}`}
          value={`${formatInteger(recommended.tdee)} kcal`}
        />
        <Row
          label={`Goal: ${getGoalLabel(profile.goal)} (${recommended.calorieAdjustment > 0 ? '+' : ''}${Math.round(recommended.calorieAdjustment * 100)}%)`}
          value={`${formatInteger(recommended.targets.calories)} kcal`}
        />
        <Row label={`Protein ${recommended.proteinPerKg} g per kg body weight`} value={`${recommended.targets.protein} g`} />
        <Row label="Fat ~27% of calories" value={`${recommended.targets.fat} g`} />
        <Row label="Carbs: the remaining calories" value={`${recommended.targets.carbs} g`} />
        <Row label="Fiber 14 g per 1,000 kcal" value={`${recommended.targets.fiber} g`} />
        <AppText variant="caption" color="textTertiary">
          Your activity level already covers daily movement, so calories burned from steps are shown
          separately and not added to your food allowance.
        </AppText>
      </Card>

      <Card style={styles.card}>
        <SwitchRow
          label="Use custom targets"
          description="Override the calculated values, for example on a coach's plan"
          value={custom}
          onValueChange={(next) => {
            setCustom(next);
            if (next && !resolved.isCustom) setValues(recommended.targets);
          }}
          testID="targets-custom"
        />
        {custom ? (
          <View style={styles.fields}>
            {FIELDS.map(({ key, label, suffix, max }) => (
              <NumberField
                key={key}
                label={label}
                suffix={suffix}
                value={values[key]}
                onChangeValue={(v) => setValues((prev) => ({ ...prev, [key]: v }))}
                error={Number.isFinite(values[key]) && values[key] > 0 && values[key] <= max ? undefined : `Enter 1–${max}`}
              />
            ))}
            <AppText variant="caption" color={Math.abs(macroKcal - values.calories) > 150 ? 'warning' : 'textTertiary'}>
              Macros add up to {formatInteger(macroKcal)} kcal.
            </AppText>
          </View>
        ) : null}
      </Card>
    </Screen>
  );
}

function Row({ label, value }: { label: string; value: string }) {
  const styles = useStyles();
  return (
    <View style={styles.row}>
      <AppText variant="subhead" color="textSecondary" style={styles.rowLabel}>
        {label}
      </AppText>
      <AppText variant="subhead" weight="semibold" tabular>
        {value}
      </AppText>
    </View>
  );
}

const useStyles = makeStyles((t) => ({
  card: { gap: t.spacing.md },
  fields: { gap: t.spacing.md },
  row: { flexDirection: 'row', justifyContent: 'space-between', gap: t.spacing.md },
  rowLabel: { flex: 1 },
}));
