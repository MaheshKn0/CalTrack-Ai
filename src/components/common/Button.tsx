import type { LucideIcon } from 'lucide-react-native';
import { ActivityIndicator, StyleSheet, View, type StyleProp, type ViewStyle } from 'react-native';

import { BRAND_COLORS } from '@/constants/brand-mark';
import { haptics } from '@/services/haptics';
import { makeStyles, useTheme } from '@/theme';

import { AppText } from './AppText';
import { PressableScale } from './PressableScale';

/** `brand` is the lime call-to-action used on dark brand screens. */
type ButtonVariant = 'primary' | 'brand' | 'secondary' | 'ghost' | 'danger';
type ButtonSize = 'md' | 'sm';

export interface ButtonProps {
  label: string;
  onPress: () => void;
  variant?: ButtonVariant;
  size?: ButtonSize;
  icon?: LucideIcon;
  /** Put the icon after the label, e.g. a forward arrow on "Continue". */
  iconPosition?: 'left' | 'right';
  loading?: boolean;
  disabled?: boolean;
  fullWidth?: boolean;
  style?: StyleProp<ViewStyle>;
  testID?: string;
  accessibilityHint?: string;
}

export function Button({
  label,
  onPress,
  variant = 'primary',
  size = 'md',
  icon: Icon,
  iconPosition = 'left',
  loading = false,
  disabled = false,
  fullWidth = false,
  style,
  testID,
  accessibilityHint,
}: ButtonProps) {
  const styles = useStyles();
  const { colors } = useTheme();
  const isDisabled = disabled || loading;

  const contentColor = {
    primary: colors.onPrimary,
    brand: BRAND_COLORS.ink,
    secondary: colors.text,
    ghost: colors.primary,
    danger: colors.danger,
  }[variant];

  return (
    <PressableScale
      testID={testID}
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityHint={accessibilityHint}
      accessibilityState={{ disabled: isDisabled, busy: loading }}
      disabled={isDisabled}
      onPress={() => {
        haptics.tap();
        onPress();
      }}
      style={[
        styles.base,
        styles[size],
        styles[variant],
        fullWidth && styles.fullWidth,
        isDisabled && styles.disabled,
        style,
      ]}
    >
      {loading ? (
        <ActivityIndicator color={contentColor} />
      ) : (
        <View style={[styles.content, iconPosition === 'right' && styles.contentReversed]}>
          {Icon ? (
            <Icon size={size === 'sm' ? 16 : 18} color={contentColor} strokeWidth={2.25} />
          ) : null}
          <AppText
            variant={size === 'sm' ? 'subhead' : 'callout'}
            weight="semibold"
            style={{ color: contentColor }}
            numberOfLines={1}
          >
            {label}
          </AppText>
        </View>
      )}
    </PressableScale>
  );
}

const useStyles = makeStyles((t) => ({
  base: {
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: t.radius.pill,
    paddingHorizontal: t.spacing.xl,
  },
  md: { minHeight: t.layout.controlHeight },
  sm: { minHeight: t.layout.controlHeightSmall, paddingHorizontal: t.spacing.lg },
  primary: { backgroundColor: t.colors.primary },
  brand: { backgroundColor: BRAND_COLORS.lime, boxShadow: '0px 8px 20px rgba(198, 244, 50, 0.30)' },
  secondary: {
    backgroundColor: t.colors.surfaceMuted,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: t.colors.border,
  },
  ghost: { backgroundColor: 'transparent' },
  danger: { backgroundColor: t.colors.dangerSoft },
  fullWidth: { alignSelf: 'stretch' },
  disabled: { opacity: 0.45 },
  content: { flexDirection: 'row', alignItems: 'center', gap: t.spacing.sm },
  contentReversed: { flexDirection: 'row-reverse' },
}));
