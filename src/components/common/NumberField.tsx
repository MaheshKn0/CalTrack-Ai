import { useState } from 'react';

import { TextField, type TextFieldProps } from './TextField';

export interface NumberFieldProps extends Omit<
  TextFieldProps,
  'value' | 'onChangeText' | 'keyboardType' | 'inputMode'
> {
  /** `NaN` represents an empty or unparseable entry, so validation can flag it. */
  value: number;
  onChangeValue: (value: number) => void;
  /** Allow a decimal point (e.g. weight). */
  decimal?: boolean;
}

const toText = (value: number) => (Number.isFinite(value) ? String(value) : '');

function sanitize(text: string, decimal: boolean): string {
  const cleaned = text.replace(decimal ? /[^0-9.]/g : /[^0-9]/g, '');
  if (!decimal) return cleaned;
  const [whole = '', ...rest] = cleaned.split('.');
  return rest.length ? `${whole}.${rest.join('').slice(0, 2)}` : whole;
}

/**
 * Numeric text input that exposes a number. It keeps its own text so partial
 * input such as "60." stays visible while typing.
 */
export function NumberField({ value, onChangeValue, decimal = false, ...rest }: NumberFieldProps) {
  const [text, setText] = useState(() => toText(value));
  const [lastValue, setLastValue] = useState(value);

  // Sync when the value is changed from outside (e.g. form reset).
  if (!Object.is(value, lastValue)) {
    setLastValue(value);
    if (!Object.is(Number.parseFloat(text), value)) setText(toText(value));
  }

  return (
    <TextField
      {...rest}
      value={text}
      inputMode={decimal ? 'decimal' : 'numeric'}
      keyboardType={decimal ? 'decimal-pad' : 'number-pad'}
      onChangeText={(next) => {
        const clean = sanitize(next, decimal);
        setText(clean);
        const parsed = clean === '' || clean === '.' ? Number.NaN : Number.parseFloat(clean);
        setLastValue(parsed);
        onChangeValue(parsed);
      }}
    />
  );
}
