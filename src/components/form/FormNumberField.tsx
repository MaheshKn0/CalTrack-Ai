import { type Control, type FieldPath, type FieldValues, useController } from 'react-hook-form';

import { NumberField, type NumberFieldProps } from '@/components/common';

export interface FormNumberFieldProps<T extends FieldValues> extends Omit<
  NumberFieldProps,
  'value' | 'onChangeValue' | 'onBlur' | 'error' | 'ref'
> {
  control: Control<T>;
  name: FieldPath<T>;
  /** Other fields to re-validate when this one changes (cross-field rules). */
  deps?: FieldPath<T>[];
}

export function FormNumberField<T extends FieldValues>({
  control,
  name,
  deps,
  ...rest
}: FormNumberFieldProps<T>) {
  const {
    field: { ref, value, onChange, onBlur },
    fieldState: { error },
  } = useController({ control, name, rules: { deps } });

  return (
    <NumberField
      {...rest}
      ref={ref}
      value={value as number}
      onChangeValue={onChange}
      onBlur={onBlur}
      error={error?.message}
    />
  );
}
