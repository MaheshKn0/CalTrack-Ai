import { View } from 'react-native';
import { type Control, type FieldPath, type FieldValues, useController } from 'react-hook-form';

import { AppText, SegmentedControl, type SegmentOption } from '@/components/common';
import { makeStyles } from '@/theme';

export interface FormSegmentedControlProps<T extends FieldValues, V extends string> {
  control: Control<T>;
  name: FieldPath<T>;
  label: string;
  options: readonly SegmentOption<V>[];
  testID?: string;
}

export function FormSegmentedControl<T extends FieldValues, V extends string>({
  control,
  name,
  label,
  options,
  testID,
}: FormSegmentedControlProps<T, V>) {
  const styles = useStyles();
  const { field } = useController({ control, name });
  return (
    <View style={styles.container}>
      <AppText variant="footnote" weight="medium" color="textSecondary">
        {label}
      </AppText>
      <SegmentedControl
        testID={testID}
        accessibilityLabel={label}
        options={options}
        value={field.value as V}
        onChange={field.onChange}
      />
    </View>
  );
}

const useStyles = makeStyles((t) => ({
  container: { gap: t.spacing.xs + t.spacing.xxs },
}));
