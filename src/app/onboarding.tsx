import ArrowLeft from 'lucide-react-native/icons/arrow-left';
import ArrowRight from 'lucide-react-native/icons/arrow-right';
import ShieldCheck from 'lucide-react-native/icons/shield-check';
import { useEffect, useRef, useState } from 'react';
import { useWatch } from 'react-hook-form';
import { BackHandler, Keyboard, StyleSheet, Text, View } from 'react-native';
import type { KeyboardAwareScrollViewRef } from 'react-native-keyboard-controller';
import Animated, { FadeIn } from 'react-native-reanimated';

import {
  AppText,
  BrandMark,
  Button,
  Card,
  ProgressBar,
  Screen,
  SectionHeader,
} from '@/components/common';
import { FormNumberField, FormOptionList, FormSegmentedControl } from '@/components/form';
import { BRAND_COLORS as C } from '@/constants/brand-mark';
import { calculateRecommendedTargets, type TargetBreakdown } from '@/features/nutrition/engine';
import {
  ACTIVITY_OPTIONS,
  DEFAULT_PROFILE,
  GENDER_OPTIONS,
  getActivityLabel,
  getGoalLabel,
  GOAL_OPTIONS,
  type ProfileInput,
  useProfileStore,
} from '@/features/profile';
import { useProfileForm } from '@/features/profile/hooks/use-profile-form';
import { haptics } from '@/services/haptics';
import { makeStyles, useTheme } from '@/theme';
import { formatInteger } from '@/utils/format';

const STEPS = [
  {
    title: 'About You!',
    subtitle: 'Your fitness journey starts here.\nLet’s build a plan that works for you.',
    fields: ['gender', 'age', 'heightCm', 'weightKg'] as const,
  },
  {
    title: 'Your goal and activity.',
    subtitle: 'Pick what fits you best. You can change it any time in Profile.',
    fields: ['goal', 'activityLevel', 'dailyStepsMin', 'dailyStepsMax'] as const,
  },
];

/** First-run setup in two short screens. Saving opens Home. */
export default function OnboardingScreen() {
  const styles = useStyles();
  const { scheme } = useTheme();
  const saveProfile = useProfileStore((s) => s.saveProfile);
  const { form, submit, saving } = useProfileForm({
    initialValues: DEFAULT_PROFILE,
    onSave: saveProfile,
    keepBusyAfterSave: true,
  });
  const { control, trigger } = form;
  const values = { ...DEFAULT_PROFILE, ...useWatch({ control }) } as ProfileInput;
  const [step, setStep] = useState(0);
  const scrollRef = useRef<KeyboardAwareScrollViewRef>(null);
  const current = STEPS[step] ?? STEPS[0]!;
  const isLast = step === STEPS.length - 1;
  const accent = scheme === 'dark' ? C.lime : C.wordmarkAccent;

  const goTo = (next: number) => {
    Keyboard.dismiss();
    setStep(next);
    scrollRef.current?.scrollTo({ y: 0, animated: false });
  };

  const onContinue = async () => {
    if (isLast) {
      submit();
      return;
    }
    Keyboard.dismiss();
    if (!(await trigger([...current.fields]))) {
      haptics.error();
      return;
    }
    haptics.selection();
    goTo(step + 1);
  };

  // Android back returns to the first screen instead of closing the app.
  useEffect(() => {
    const sub = BackHandler.addEventListener('hardwareBackPress', () => {
      if (step === 0 || saving) return false;
      goTo(step - 1);
      return true;
    });
    return () => sub.remove();
  });

  // Live breakdown on the second screen, hidden while a number is half-typed.
  const numbersValid = [values.age, values.heightCm, values.weightKg].every(Number.isFinite);
  const plan = numbersValid ? calculateRecommendedTargets(values) : null;

  return (
    <Screen
      scrollRef={scrollRef}
      bottomInset
      testID="onboarding-screen"
      footer={
        <View style={styles.footerStack}>
          <View
            style={styles.privacy}
            accessible
            accessibilityLabel="Your information stays on this device."
          >
            <ShieldCheck size={16} color={accent} strokeWidth={2.4} />
            <AppText variant="footnote" color="textSecondary">
              Your information stays private on this device.
            </AppText>
          </View>
          <View style={styles.footer}>
            {step > 0 ? (
              <Button
                label="Back"
                icon={ArrowLeft}
                variant="secondary"
                onPress={() => goTo(step - 1)}
                disabled={saving}
                style={styles.back}
                testID="onboarding-back"
              />
            ) : null}
            <Button
              label={isLast ? 'Start tracking' : 'Continue'}
              icon={isLast ? undefined : ArrowRight}
              iconPosition="right"
              onPress={onContinue}
              loading={saving}
              style={styles.next}
              testID={isLast ? 'profile-submit' : 'onboarding-continue'}
            />
          </View>
        </View>
      }
    >
      <View style={styles.header}>
        <View style={styles.topRow}>
          <View style={styles.brand} accessible accessibilityLabel="CalTrack AI">
            <BrandMark size={30} />
            <Text style={styles.wordmark} maxFontSizeMultiplier={1.2}>
              CalTrack <Text style={[styles.wordmarkAccent, { color: accent }]}>AI</Text>
            </Text>
          </View>
          <AppText variant="footnote" weight="semibold" color="textSecondary">
            Step {step + 1} of {STEPS.length}
          </AppText>
        </View>

        <View
          style={styles.progress}
          accessible
          accessibilityRole="progressbar"
          accessibilityLabel={`Step ${step + 1} of ${STEPS.length}`}
        >
          {STEPS.map((s, i) => (
            <View key={s.title} style={styles.segment}>
              <ProgressBar progress={i <= step ? 1 : 0} color={C.green} height={5} />
            </View>
          ))}
        </View>

        <Animated.View
          key={`title-${step}`}
          entering={FadeIn.duration(250)}
          style={styles.titleBlock}
        >
          <AppText variant="title1" accessibilityRole="header">
            {current.title}
          </AppText>
          <AppText variant="subhead" color="textSecondary">
            {current.subtitle}
          </AppText>
        </Animated.View>
      </View>

      <Animated.View key={`body-${step}`} entering={FadeIn.duration(250)} style={styles.body}>
        {step === 0 ? (
          <Card style={styles.fields}>
            <FormSegmentedControl
              control={control}
              name="gender"
              label="Sex"
              options={GENDER_OPTIONS}
              testID="profile-gender"
            />
            <FormNumberField
              control={control}
              name="age"
              label="Age"
              suffix="yrs"
              testID="profile-age"
            />
            <View style={styles.row}>
              <View style={styles.cell}>
                <FormNumberField
                  control={control}
                  name="heightCm"
                  label="Height"
                  suffix="cm"
                  decimal
                  testID="profile-height"
                />
              </View>
              <View style={styles.cell}>
                <FormNumberField
                  control={control}
                  name="weightKg"
                  label="Weight"
                  suffix="kg"
                  decimal
                  testID="profile-weight"
                />
              </View>
            </View>
          </Card>
        ) : (
          <>
            <View style={styles.section}>
              <SectionHeader title="Goal" />
              <FormOptionList
                control={control}
                name="goal"
                accessibilityLabel="Goal"
                options={GOAL_OPTIONS}
                testID="profile-goal"
              />
            </View>

            <View style={styles.section}>
              <SectionHeader
                title="Activity level"
                description="Your typical week, including workouts."
              />
              <FormOptionList
                control={control}
                name="activityLevel"
                accessibilityLabel="Activity level"
                options={ACTIVITY_OPTIONS}
                testID="profile-activity"
              />
            </View>

            <View style={styles.section}>
              <SectionHeader title="Daily steps" description="Your usual daily step range." />
              <Card style={styles.row}>
                <View style={styles.cell}>
                  <FormNumberField
                    control={control}
                    name="dailyStepsMin"
                    label="From"
                    suffix="steps"
                    deps={['dailyStepsMax']}
                    testID="profile-steps-min"
                  />
                </View>
                <View style={styles.cell}>
                  <FormNumberField
                    control={control}
                    name="dailyStepsMax"
                    label="To"
                    suffix="steps"
                    testID="profile-steps-max"
                  />
                </View>
              </Card>
            </View>

            {plan ? <DailyIntake plan={plan} values={values} /> : null}
          </>
        )}
      </Animated.View>
    </Screen>
  );
}

/** The daily intake, with each step of how it is worked out. */
function DailyIntake({ plan, values }: { plan: TargetBreakdown; values: ProfileInput }) {
  const styles = useStyles();
  const { targets } = plan;
  const adjustment = Math.round(plan.calorieAdjustment * 100);

  const calorieSteps: [string, string][] = [
    [
      'Calories your body burns at rest (Mifflin-St Jeor formula)',
      `${formatInteger(plan.bmr)} kcal`,
    ],
    [
      `× ${plan.activityFactor} for your activity (${getActivityLabel(values.activityLevel).toLowerCase()})`,
      `${formatInteger(plan.tdee)} kcal`,
    ],
    [
      adjustment === 0
        ? `No change for “${getGoalLabel(values.goal)}”`
        : `${adjustment > 0 ? '+' : '−'}${Math.abs(adjustment)}% for “${getGoalLabel(values.goal)}”`,
      `${formatInteger(targets.calories)} kcal`,
    ],
  ];
  const macroSteps: [string, string][] = [
    [`Protein: ${plan.proteinPerKg} g per kg of body weight`, `${targets.protein} g`],
    ['Fat: about 27% of calories', `${targets.fat} g`],
    ['Carbs: the remaining calories', `${targets.carbs} g`],
    ['Fiber: 14 g per 1,000 kcal', `${targets.fiber} g`],
  ];

  const row = ([label, value]: [string, string]) => (
    <View key={label} style={styles.intakeRow}>
      <AppText variant="footnote" color="textSecondary" style={styles.intakeLabel}>
        {label}
      </AppText>
      <AppText variant="footnote" weight="semibold" tabular>
        {value}
      </AppText>
    </View>
  );

  return (
    <Card variant="muted" style={styles.intake} testID="onboarding-preview">
      <View style={styles.intakeTotal}>
        <AppText variant="title3">Daily Calorie Targets</AppText>
        <AppText variant="title2" tabular>
          {formatInteger(targets.calories)} kcal
        </AppText>
      </View>
      <AppText variant="footnote" weight="semibold">
        How we calculate it
      </AppText>
      {calorieSteps.map(row)}
      <View style={styles.divider} />
      {macroSteps.map(row)}
      <AppText variant="caption" color="textTertiary">
        Calories burned from steps are shown separately and not added, because your activity level
        already counts them.
      </AppText>
    </Card>
  );
}

const useStyles = makeStyles((t) => ({
  header: { gap: t.spacing.lg, paddingTop: t.spacing.sm },
  topRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  brand: { flexDirection: 'row', alignItems: 'center', gap: t.spacing.sm },
  wordmark: {
    fontFamily: 'Sora',
    fontWeight: '800',
    fontSize: 19,
    letterSpacing: -0.4,
    color: t.colors.text,
  },
  wordmarkAccent: { fontFamily: 'Sora', fontWeight: '400' },
  progress: { flexDirection: 'row', gap: t.spacing.sm },
  segment: { flex: 1 },
  titleBlock: { gap: t.spacing.xs, marginTop: t.spacing.xs },
  body: { gap: t.spacing.xxl },
  fields: { gap: t.spacing.lg },
  section: { gap: t.spacing.md },
  row: { flexDirection: 'row', gap: t.spacing.md },
  cell: { flex: 1 },
  intake: { gap: t.spacing.md, backgroundColor: '#D8E0DA' },
  intakeTotal: {
    flexDirection: 'row',
    alignItems: 'baseline',
    justifyContent: 'space-between',
    gap: t.spacing.md,
  },
  intakeRow: { flexDirection: 'row', justifyContent: 'space-between', gap: t.spacing.md },
  intakeLabel: { flex: 1 },
  divider: { height: StyleSheet.hairlineWidth, backgroundColor: t.colors.borderStrong },
  footerStack: { gap: t.spacing.md },
  privacy: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: t.spacing.xs + 2,
  },
  footer: { flexDirection: 'row', gap: t.spacing.md },
  back: { minWidth: 110 },
  next: { flex: 1 },
}));
