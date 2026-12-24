import { type Control, type FieldPath, type FieldValues, useController } from 'react-hook-form';

import { TextField, type TextFieldProps } from '@/components/common';

export interface FormTextFieldProps<T extends FieldValues>
  extends Omit<TextFieldProps, 'value' | 'onChangeText' | 'onBlur' | 'error' | 'ref'> {
  control: Control<T>;
  name: FieldPath<T>;
}

export function FormTextField<T extends FieldValues>({ control, name, ...rest }: FormTextFieldProps<T>) {
  const {
    field: { ref, value, onChange, onBlur },
    fieldState: { error },
  } = useController({ control, name });
  return (
    <TextField
      {...rest}
      ref={ref}
      value={(value as string | undefined) ?? ''}
      onChangeText={onChange}
      onBlur={onBlur}
      error={error?.message}
    />
  );
}
