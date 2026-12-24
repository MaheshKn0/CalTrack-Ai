import { type ComponentRef, type Ref, useState } from 'react';
import { TextInput, View, type TextInputProps } from 'react-native';

import { fontFamily, makeStyles, useTheme } from '@/theme';

import { AppText } from './AppText';

export interface TextFieldProps extends Omit<TextInputProps, 'style'> {
  label: string;
  error?: string;
  hint?: string;
  /** Unit or trailing text, e.g. "kg". */
  suffix?: string;
  ref?: Ref<ComponentRef<typeof TextInput>>;
}

export function TextField({
  label,
  error,
  hint,
  suffix,
  onFocus,
  onBlur,
  editable = true,
  testID,
  ref,
  ...inputProps
}: TextFieldProps) {
  const styles = useStyles();
  const { colors } = useTheme();
  const [focused, setFocused] = useState(false);
  const message = error ?? hint;

  return (
    <View style={styles.container}>
      <AppText variant="footnote" weight="medium" color="textSecondary">
        {label}
      </AppText>
      <View
        style={[
          styles.inputRow,
          focused && styles.inputRowFocused,
          error ? styles.inputRowError : null,
          !editable && styles.inputRowDisabled,
        ]}
      >
        <TextInput
          ref={ref}
          testID={testID}
          accessibilityLabel={label}
          accessibilityHint={message}
          editable={editable}
          placeholderTextColor={colors.textTertiary}
          selectionColor={colors.primary}
          cursorColor={colors.primary}
          style={styles.input}
          onFocus={(e) => {
            setFocused(true);
            onFocus?.(e);
          }}
          onBlur={(e) => {
            setFocused(false);
            onBlur?.(e);
          }}
          {...inputProps}
        />
        {suffix ? (
          <AppText variant="subhead" color="textTertiary" importantForAccessibility="no">
            {suffix}
          </AppText>
        ) : null}
      </View>
      {message ? (
        <AppText
          variant="caption"
          color={error ? 'danger' : 'textTertiary'}
          accessibilityLiveRegion={error ? 'polite' : 'none'}
          testID={testID ? `${testID}-message` : undefined}
        >
          {message}
        </AppText>
      ) : null}
    </View>
  );
}

const useStyles = makeStyles((t) => ({
  container: { gap: t.spacing.xs + t.spacing.xxs },
  inputRow: {
    flexDirection: 'row',
    alignItems: 'center',
    minHeight: t.layout.controlHeight,
    paddingHorizontal: t.spacing.lg,
    borderRadius: t.radius.md,
    backgroundColor: t.colors.surfaceMuted,
    borderWidth: 1.5,
    borderColor: 'transparent',
    gap: t.spacing.sm,
  },
  inputRowFocused: { borderColor: t.colors.primary, backgroundColor: t.colors.surface },
  inputRowError: { borderColor: t.colors.danger },
  inputRowDisabled: { opacity: 0.5 },
  input: {
    flex: 1,
    fontFamily,
    fontSize: t.typography.body.fontSize,
    fontWeight: t.fontWeights.medium,
    color: t.colors.text,
    paddingVertical: t.spacing.md,
    fontVariant: ['tabular-nums'],
  },
}));
