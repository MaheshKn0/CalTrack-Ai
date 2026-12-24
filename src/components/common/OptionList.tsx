import Check from 'lucide-react-native/icons/check';
import { Keyboard, View } from 'react-native';

import { haptics } from '@/services/haptics';
import { makeStyles, useTheme } from '@/theme';

import { AppText } from './AppText';
import { PressableScale } from './PressableScale';

export interface ListOption<T extends string> {
  value: T;
  label: string;
  description?: string;
}

export interface OptionListProps<T extends string> {
  options: readonly ListOption<T>[];
  value: T;
  onChange: (value: T) => void;
  accessibilityLabel: string;
  testID?: string;
}

/** Single-choice list of selectable cards (radio group). */
export function OptionList<T extends string>({
  options,
  value,
  onChange,
  accessibilityLabel,
  testID,
}: OptionListProps<T>) {
  const styles = useStyles();
  const { colors } = useTheme();

  return (
    <View
      testID={testID}
      accessibilityRole="radiogroup"
      accessibilityLabel={accessibilityLabel}
      style={styles.list}
    >
      {options.map((option) => {
        const selected = option.value === value;
        return (
          <PressableScale
            key={option.value}
            activeScale={0.985}
            testID={testID ? `${testID}-${option.value}` : undefined}
            accessibilityRole="radio"
            accessibilityLabel={option.label}
            accessibilityHint={option.description}
            accessibilityState={{ checked: selected }}
            style={[styles.option, selected && styles.optionSelected]}
            onPress={() => {
              // Choosing an option ends text entry: close the keyboard and blur the field.
              Keyboard.dismiss();
              if (selected) return;
              haptics.selection();
              onChange(option.value);
            }}
          >
            <View style={styles.text}>
              <AppText variant="callout" weight={selected ? 'semibold' : 'medium'}>
                {option.label}
              </AppText>
              {option.description ? (
                <AppText variant="footnote" color="textSecondary">
                  {option.description}
                </AppText>
              ) : null}
            </View>
            <View style={[styles.indicator, selected && styles.indicatorSelected]}>
              {selected ? <Check size={14} color={colors.onPrimary} strokeWidth={3} /> : null}
            </View>
          </PressableScale>
        );
      })}
    </View>
  );
}

const useStyles = makeStyles((t) => ({
  list: { gap: t.spacing.sm },
  option: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: t.spacing.md,
    paddingVertical: t.spacing.md + 2,
    paddingHorizontal: t.spacing.lg,
    borderRadius: t.radius.md,
    backgroundColor: t.colors.surfaceMuted,
    borderWidth: 1.5,
    borderColor: 'transparent',
  },
  optionSelected: { backgroundColor: t.colors.primarySoft, borderColor: t.colors.primary },
  text: { flex: 1, gap: t.spacing.xxs },
  indicator: {
    width: 22,
    height: 22,
    borderRadius: 11,
    borderWidth: 1.5,
    borderColor: t.colors.borderStrong,
    alignItems: 'center',
    justifyContent: 'center',
  },
  indicatorSelected: { backgroundColor: t.colors.primary, borderColor: t.colors.primary },
}));
