import { type Control, type FieldPath, type FieldValues, useController } from 'react-hook-form';

import { type ListOption, OptionList } from '@/components/common';

export interface FormOptionListProps<T extends FieldValues, V extends string> {
  control: Control<T>;
  name: FieldPath<T>;
  accessibilityLabel: string;
  options: readonly ListOption<V>[];
  testID?: string;
}

export function FormOptionList<T extends FieldValues, V extends string>({
  control,
  name,
  accessibilityLabel,
  options,
  testID,
}: FormOptionListProps<T, V>) {
  const { field } = useController({ control, name });
  return (
    <OptionList
      testID={testID}
      accessibilityLabel={accessibilityLabel}
      options={options}
      value={field.value as V}
      onChange={field.onChange}
    />
  );
}
