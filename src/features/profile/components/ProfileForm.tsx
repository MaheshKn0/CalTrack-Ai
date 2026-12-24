import { View } from 'react-native';
import { useFormState } from 'react-hook-form';

import { Button, Card, SectionHeader } from '@/components/common';
import { FormNumberField, FormOptionList, FormSegmentedControl } from '@/components/form';
import { makeStyles } from '@/theme';

import { useProfileForm } from '../hooks/use-profile-form';
import { DEFAULT_PROFILE } from '../profile.defaults';
import { ACTIVITY_OPTIONS, GENDER_OPTIONS, GOAL_OPTIONS } from '../profile.options';
import type { ProfileInput } from '../profile.schema';

export interface ProfileFormProps {
  initialValues: ProfileInput;
  submitLabel: string;
  onSave: (values: ProfileInput) => void;
  /** Edit mode: submit is enabled only when something changed. */
  requireChanges?: boolean;
  showRestoreDefaults?: boolean;
  /** First-run setup: keep the button busy after saving, because the screen navigates away. */
  keepBusyAfterSave?: boolean;
}

export function ProfileForm({
  initialValues,
  submitLabel,
  onSave,
  requireChanges = false,
  showRestoreDefaults = false,
  keepBusyAfterSave = false,
}: ProfileFormProps) {
  const styles = useStyles();
  const { form, submit, restore, saving } = useProfileForm({
    initialValues,
    onSave,
    keepBusyAfterSave,
  });
  const { control } = form;
  const { isDirty } = useFormState({ control });

  return (
    <View style={styles.container} testID="profile-form">
      <View style={styles.section}>
        <SectionHeader title="Body" description="Used to estimate your energy needs." />
        <Card style={styles.fields}>
          <View style={styles.row}>
            <View style={styles.cell}>
              <FormNumberField
                control={control}
                name="age"
                label="Age"
                suffix="yrs"
                testID="profile-age"
              />
            </View>
            <View style={styles.cell}>
              <FormSegmentedControl
                control={control}
                name="gender"
                label="Gender"
                options={GENDER_OPTIONS}
                testID="profile-gender"
              />
            </View>
          </View>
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
      </View>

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
          description="Your typical week, including training."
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
        <SectionHeader title="Daily steps target" description="Your usual daily step range." />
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

      <View style={styles.actions}>
        <Button
          label={submitLabel}
          onPress={submit}
          loading={saving}
          disabled={saving || (requireChanges && !isDirty)}
          fullWidth
          testID="profile-submit"
        />
        {showRestoreDefaults ? (
          <Button
            label="Restore starting values"
            variant="ghost"
            size="sm"
            onPress={() => restore(DEFAULT_PROFILE)}
            testID="profile-restore-defaults"
            accessibilityHint="Fills the form with the original starting values. Nothing is saved until you tap save."
          />
        ) : null}
      </View>
    </View>
  );
}

const useStyles = makeStyles((t) => ({
  container: { gap: t.spacing.xxl },
  section: { gap: t.spacing.md },
  fields: { gap: t.spacing.lg },
  row: { flexDirection: 'row', gap: t.spacing.md },
  cell: { flex: 1 },
  actions: { gap: t.spacing.sm, alignItems: 'center' },
}));
