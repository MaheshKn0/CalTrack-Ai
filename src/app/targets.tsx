import { useIsFocused } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import Calculator from 'lucide-react-native/icons/calculator';
import Pencil from 'lucide-react-native/icons/pencil';
import SlidersHorizontal from 'lucide-react-native/icons/sliders-horizontal';
import { useState } from 'react';
import { Keyboard, Pressable, Text, View } from 'react-native';

import { HeroNavBar } from '@/components/brand/HeroNavBar';
import { HeroPanel, ON_DARK } from '@/components/brand/HeroPanel';
import { AnimatedNumber, AppText, Button, Card, NumberField, Screen } from '@/components/common';
import { SectionTitle } from '@/components/dashboard/SectionTitle';
import { showDialog } from '@/components/dialog';
import { BRAND_COLORS as C } from '@/constants/brand-mark';
import { useTargetsStore } from '@/features/nutrition/targets.store';
import { useDailyTargets } from '@/features/nutrition/use-daily-targets';
import { getActivityLabel, getGoalLabel, useProfile } from '@/features/profile';
import { haptics } from '@/services/haptics';
import { showToast } from '@/services/toast';
import { fontFamily, makeStyles, useTheme } from '@/theme';
import type { DailyTargets } from '@/types/nutrition';
import { formatInteger } from '@/utils/format';

const FIELDS: {
  key: keyof DailyTargets;
  label: string;
  suffix: string;
  max: number;
  color: string;
}[] = [
  { key: 'calories', label: 'Calories', suffix: 'kcal', max: 6000, color: '#FF7A1A' },
  { key: 'protein', label: 'Protein', suffix: 'g', max: 400, color: C.green },
  { key: 'carbs', label: 'Carbs', suffix: 'g', max: 800, color: '#A3CC1F' },
  { key: 'fat', label: 'Fat', suffix: 'g', max: 300, color: '#F2B21B' },
  { key: 'fiber', label: 'Fiber', suffix: 'g', max: 100, color: '#0D9488' },
];
const MACRO_FIELDS = FIELDS.filter((f) => f.key !== 'calories');

const validValue = (key: keyof DailyTargets, v: number) => {
  const max = FIELDS.find((f) => f.key === key)?.max ?? 0;
  return Number.isFinite(v) && v > 0 && v <= max;
};

export default function TargetsScreen() {
  const styles = useStyles();
  const { scheme } = useTheme();
  const focused = useIsFocused();
  const profile = useProfile();
  const resolved = useDailyTargets();
  const savedCustom = useTargetsStore((s) => s.custom);
  const setCustomTargets = useTargetsStore((s) => s.setCustomTargets);
  const resetToAuto = useTargetsStore((s) => s.resetToAutoTargets);
  /** null = viewing; otherwise the values being edited. */
  const [draft, setDraft] = useState<DailyTargets | null>(null);
  const accent = scheme === 'dark' ? C.lime : C.wordmarkAccent;

  if (!profile || !resolved) return null;
  const { recommended, isCustom } = resolved;
  const editing = draft != null;
  const shown = draft ?? resolved.targets;
  const draftValid = !draft || FIELDS.every(({ key }) => validValue(key, draft[key]));
  const macroKcal = shown.protein * 4 + shown.carbs * 4 + shown.fat * 9;
  const adjustment = Math.round(recommended.calorieAdjustment * 100);

  const startEditing = () => {
    haptics.selection();
    setDraft({ ...(isCustom ? resolved.targets : (savedCustom ?? recommended.targets)) });
  };
  const cancel = () => {
    Keyboard.dismiss();
    setDraft(null);
  };
  const save = () => {
    if (!draft || !draftValid) return;
    Keyboard.dismiss();
    setCustomTargets({ ...draft });
    setDraft(null);
    haptics.success();
    showToast('Custom targets saved');
  };
  const switchToCalculated = () => {
    if (!isCustom) {
      setDraft(null);
      return;
    }
    showDialog({
      title: 'Use calculated targets?',
      message:
        'Your targets will follow your profile again. Your custom values are kept if you switch back.',
      icon: Calculator,
      actions: [
        { label: 'Cancel', style: 'cancel' },
        {
          label: 'Use calculated',
          onPress: () => {
            resetToAuto();
            setDraft(null);
            haptics.success();
            showToast('Using calculated targets');
          },
        },
      ],
    });
  };

  const mode: 'calculated' | 'custom' = editing || isCustom ? 'custom' : 'calculated';

  return (
    <Screen
      bottomInset
      testID="targets-screen"
      footer={
        editing ? (
          <View style={styles.footer}>
            <Button
              label="Cancel"
              variant="secondary"
              onPress={cancel}
              style={styles.footerCancel}
            />
            <Button
              label="Save targets"
              onPress={save}
              disabled={!draftValid}
              style={styles.flex}
              testID="targets-save"
            />
          </View>
        ) : undefined
      }
    >
      {focused ? <StatusBar style="light" /> : null}
      <HeroPanel glow={{ x: 0.85, y: 0 }}>
        <HeroNavBar
          title="Daily targets"
          subtitle={
            editing
              ? 'Editing custom targets'
              : isCustom
                ? 'Custom targets'
                : 'Calculated from your profile'
          }
        />

        <View style={styles.modes} accessibilityRole="radiogroup" accessibilityLabel="Target mode">
          {(
            [
              {
                value: 'calculated',
                label: 'Calculated',
                icon: Calculator,
                onPress: switchToCalculated,
              },
              {
                value: 'custom',
                label: 'Custom',
                icon: SlidersHorizontal,
                onPress: () => !editing && !isCustom && startEditing(),
              },
            ] as const
          ).map(({ value, label, icon: Icon, onPress }) => {
            const selected = mode === value;
            return (
              <Pressable
                key={value}
                onPress={() => {
                  if (selected) return;
                  haptics.selection();
                  onPress();
                }}
                accessibilityRole="radio"
                accessibilityState={{ checked: selected }}
                accessibilityLabel={`${label} targets`}
                style={[styles.mode, selected && styles.modeSelected]}
                testID={`targets-mode-${value}`}
              >
                <Icon size={15} color={selected ? C.ink : ON_DARK.secondary} strokeWidth={2.4} />
                <Text style={[styles.modeText, selected && styles.modeTextSelected]}>{label}</Text>
              </Pressable>
            );
          })}
        </View>

        <View
          style={styles.kcalBlock}
          accessible
          accessibilityLabel={`${formatInteger(shown.calories)} calories per day`}
        >
          <Text style={styles.overline}>CALORIES PER DAY</Text>
          <View style={styles.kcalRow}>
            <AnimatedNumber
              value={Number.isFinite(shown.calories) ? shown.calories : 0}
              style={styles.kcal}
            />
            <Text style={styles.kcalUnit}>kcal</Text>
          </View>
        </View>

        <View style={styles.macros}>
          {MACRO_FIELDS.map((f) => (
            <View
              key={f.key}
              style={styles.macro}
              accessible
              accessibilityLabel={`${f.label} ${shown[f.key]} grams`}
            >
              <View style={[styles.macroSwatch, { backgroundColor: f.color }]} />
              <Text style={styles.macroValue}>
                {Number.isFinite(shown[f.key]) ? formatInteger(shown[f.key]) : '–'}
                <Text style={styles.macroUnit}> g</Text>
              </Text>
              <Text style={styles.macroLabel}>{f.label}</Text>
            </View>
          ))}
        </View>
      </HeroPanel>

      {editing ? (
        <View style={styles.section}>
          <SectionTitle title="Edit custom targets" />
          <Card style={styles.card}>
            <NumberField
              label="Calories"
              suffix="kcal"
              value={draft.calories}
              onChangeValue={(v) => setDraft({ ...draft, calories: v })}
              error={validValue('calories', draft.calories) ? undefined : 'Enter 1–6,000'}
              testID="targets-calories"
            />
            <View style={styles.grid}>
              {MACRO_FIELDS.map((f) => (
                <View key={f.key} style={styles.gridCell}>
                  <NumberField
                    label={f.label}
                    suffix={f.suffix}
                    value={draft[f.key]}
                    onChangeValue={(v) => setDraft({ ...draft, [f.key]: v })}
                    error={validValue(f.key, draft[f.key]) ? undefined : `Enter 1–${f.max}`}
                  />
                </View>
              ))}
            </View>
            <AppText
              variant="caption"
              color={Math.abs(macroKcal - draft.calories) > 150 ? 'warning' : 'textTertiary'}
            >
              Protein, carbs and fat add up to {formatInteger(macroKcal)} kcal
              {Math.abs(macroKcal - draft.calories) > 150
                ? `, which is far from ${formatInteger(draft.calories)} kcal.`
                : '.'}
            </AppText>
            <Button
              label="Start from calculated values"
              variant="ghost"
              size="sm"
              onPress={() => setDraft({ ...recommended.targets })}
            />
          </Card>
        </View>
      ) : isCustom ? (
        <View style={styles.section}>
          <SectionTitle title="Your custom targets" meta="Saved" />
          <Card style={styles.card}>
            {FIELDS.map((f) => (
              <View key={f.key} style={styles.valueRow}>
                <View style={[styles.dot, { backgroundColor: f.color }]} />
                <AppText variant="callout" style={styles.flex}>
                  {f.label}
                </AppText>
                <AppText variant="callout" weight="bold" tabular>
                  {formatInteger(resolved.targets[f.key])} {f.suffix}
                </AppText>
              </View>
            ))}
            <AppText variant="caption" color="textTertiary">
              Calculated for you: {formatInteger(recommended.targets.calories)} kcal ·{' '}
              {recommended.targets.protein} g protein
            </AppText>
            <Button
              label="Edit targets"
              icon={Pencil}
              variant="secondary"
              onPress={startEditing}
              fullWidth
              testID="targets-edit"
            />
          </Card>
        </View>
      ) : (
        <View style={styles.section}>
          <SectionTitle title="How it's calculated" />
          <Card style={styles.card}>
            <Step
              n={1}
              label="Calories your body burns at rest (Mifflin-St Jeor)"
              value={`${formatInteger(recommended.bmr)} kcal`}
            />
            <Step
              n={2}
              label={`× ${recommended.activityFactor} for ${getActivityLabel(profile.activityLevel).toLowerCase()}`}
              value={`${formatInteger(recommended.tdee)} kcal`}
            />
            <Step
              n={3}
              label={
                adjustment === 0
                  ? `No change for “${getGoalLabel(profile.goal)}”`
                  : `${adjustment > 0 ? '+' : '−'}${Math.abs(adjustment)}% for “${getGoalLabel(profile.goal)}”`
              }
              value={`${formatInteger(recommended.targets.calories)} kcal`}
              highlight
            />
            <View style={styles.divider} />
            <Step
              n={4}
              label={`Protein: ${recommended.proteinPerKg} g per kg body weight`}
              value={`${recommended.targets.protein} g`}
            />
            <Step n={5} label="Fat: about 27% of calories" value={`${recommended.targets.fat} g`} />
            <Step
              n={6}
              label="Carbs: the remaining calories"
              value={`${recommended.targets.carbs} g`}
            />
            <Step
              n={7}
              label="Fiber: 14 g per 1,000 kcal"
              value={`${recommended.targets.fiber} g`}
            />
            <AppText variant="caption" color="textTertiary">
              Your activity level already counts daily movement, so calories burned from steps are
              shown separately and never added to this budget.
            </AppText>
          </Card>
          <Card variant="muted" style={styles.tip}>
            <SlidersHorizontal size={18} color={accent} />
            <AppText variant="footnote" color="textSecondary" style={styles.flex}>
              Following a coach&apos;s plan? Switch to{' '}
              <AppText variant="footnote" weight="semibold">
                Custom
              </AppText>{' '}
              to set your own numbers.
            </AppText>
          </Card>
        </View>
      )}
    </Screen>
  );
}

function Step({
  n,
  label,
  value,
  highlight = false,
}: {
  n: number;
  label: string;
  value: string;
  highlight?: boolean;
}) {
  const styles = useStyles();
  return (
    <View style={styles.step}>
      <View style={[styles.stepNumber, highlight && styles.stepNumberHighlight]}>
        <Text style={[styles.stepNumberText, highlight && styles.stepNumberTextHighlight]}>
          {n}
        </Text>
      </View>
      <AppText variant="footnote" color="textSecondary" style={styles.flex}>
        {label}
      </AppText>
      <AppText variant="footnote" weight="bold" tabular>
        {value}
      </AppText>
    </View>
  );
}

const useStyles = makeStyles((t) => ({
  flex: { flex: 1 },
  modes: {
    flexDirection: 'row',
    padding: 4,
    borderRadius: t.radius.pill,
    backgroundColor: 'rgba(255, 255, 255, 0.08)',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.10)',
  },
  mode: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: t.spacing.xs + 2,
    paddingVertical: t.spacing.sm + 2,
    borderRadius: t.radius.pill,
  },
  modeSelected: { backgroundColor: C.lime },
  modeText: { fontFamily, fontSize: 14, fontWeight: '700', color: ON_DARK.secondary },
  modeTextSelected: { color: C.ink },
  kcalBlock: { gap: 2 },
  overline: {
    fontFamily,
    fontSize: 11,
    fontWeight: '600',
    letterSpacing: 0.8,
    color: ON_DARK.secondary,
  },
  kcalRow: { flexDirection: 'row', alignItems: 'baseline', gap: t.spacing.xs },
  kcal: { fontFamily: 'Sora', fontSize: 46, fontWeight: '800', letterSpacing: -1.4, color: C.lime },
  kcalUnit: { fontFamily, fontSize: 16, fontWeight: '600', color: ON_DARK.secondary },
  macros: { flexDirection: 'row', gap: t.spacing.sm },
  macro: {
    flex: 1,
    gap: 3,
    padding: t.spacing.md,
    borderRadius: t.radius.lg,
    backgroundColor: 'rgba(255, 255, 255, 0.06)',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.08)',
  },
  macroSwatch: { width: 18, height: 4, borderRadius: 2, marginBottom: 2 },
  macroValue: {
    fontFamily,
    fontSize: 17,
    fontWeight: '700',
    color: ON_DARK.primary,
    fontVariant: ['tabular-nums'],
  },
  macroUnit: { fontSize: 11, fontWeight: '500', color: ON_DARK.secondary },
  macroLabel: { fontFamily, fontSize: 11, color: ON_DARK.secondary },

  section: { gap: t.spacing.md },
  card: { gap: t.spacing.md },
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: t.spacing.md },
  gridCell: { flexBasis: '46%', flexGrow: 1 },
  valueRow: { flexDirection: 'row', alignItems: 'center', gap: t.spacing.md },
  dot: { width: 10, height: 10, borderRadius: 5 },
  step: { flexDirection: 'row', alignItems: 'center', gap: t.spacing.md },
  stepNumber: {
    width: 24,
    height: 24,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: t.colors.surfaceMuted,
  },
  stepNumberHighlight: { backgroundColor: C.lime },
  stepNumberText: { fontFamily, fontSize: 12, fontWeight: '700', color: t.colors.textSecondary },
  stepNumberTextHighlight: { color: C.ink },
  divider: { height: 1, backgroundColor: t.colors.border },
  tip: { flexDirection: 'row', alignItems: 'center', gap: t.spacing.md },
  footer: { flexDirection: 'row', gap: t.spacing.md },
  footerCancel: { minWidth: 110 },
}));
