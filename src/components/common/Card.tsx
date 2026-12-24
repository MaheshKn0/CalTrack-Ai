import { View, type ViewProps } from 'react-native';

import { makeStyles, type Spacing } from '@/theme';

export interface CardProps extends ViewProps {
  variant?: 'elevated' | 'muted' | 'outlined';
  padding?: Spacing;
}

export function Card({ variant = 'elevated', padding = 'lg', style, ...rest }: CardProps) {
  const styles = useStyles();
  return <View style={[styles.base, styles[variant], styles[`pad_${padding}`], style]} {...rest} />;
}

const useStyles = makeStyles((t) => {
  const padding = Object.fromEntries(
    Object.entries(t.spacing).map(([key, value]) => [`pad_${key}`, { padding: value }]),
  ) as Record<`pad_${Spacing}`, { padding: number }>;

  return {
    base: { borderRadius: t.radius.lg },
    elevated: {
      backgroundColor: t.colors.surface,
      boxShadow: t.shadows.card,
      // Dark mode replaces the shadow with a hairline border.
      borderWidth: t.scheme === 'dark' ? 1 : 0,
      borderColor: t.colors.border,
    },
    muted: { backgroundColor: t.colors.surfaceMuted },
    outlined: { backgroundColor: 'transparent', borderWidth: 1, borderColor: t.colors.border },
    ...padding,
  };
});
