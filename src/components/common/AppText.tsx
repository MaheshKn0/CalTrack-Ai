import { StyleSheet, Text, type TextProps } from 'react-native';

import {
  type ColorTokens,
  fontFamily,
  type FontWeight,
  fontWeights,
  typography,
  type TypographyVariant,
  useTheme,
} from '@/theme';

type TextColor = Extract<
  keyof ColorTokens,
  | 'text'
  | 'textSecondary'
  | 'textTertiary'
  | 'textInverse'
  | 'primary'
  | 'onPrimary'
  | 'danger'
  | 'success'
  | 'warning'
  | 'calories'
  | 'protein'
  | 'carbs'
  | 'fat'
  | 'fiber'
  | 'water'
  | 'steps'
>;

export interface AppTextProps extends TextProps {
  variant?: TypographyVariant;
  color?: TextColor;
  weight?: FontWeight;
  align?: 'left' | 'center' | 'right';
  /** Fixed-width digits so changing numbers don't jitter. */
  tabular?: boolean;
}

/** The only text primitive in the app; it applies typography and theme color tokens. */
export function AppText({
  variant = 'body',
  color = 'text',
  weight,
  align,
  tabular,
  style,
  maxFontSizeMultiplier = 1.5,
  ...rest
}: AppTextProps) {
  const theme = useTheme();
  return (
    <Text
      maxFontSizeMultiplier={maxFontSizeMultiplier}
      style={[
        styles.base,
        typography[variant],
        { color: theme.colors[color] },
        weight && { fontWeight: fontWeights[weight] },
        align && { textAlign: align },
        tabular && styles.tabular,
        style,
      ]}
      {...rest}
    />
  );
}

const styles = StyleSheet.create({
  base: { fontFamily },
  tabular: { fontVariant: ['tabular-nums'] },
});
