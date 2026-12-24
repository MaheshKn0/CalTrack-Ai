/** 4-pt spacing scale. */
export const spacing = {
  none: 0,
  xxs: 2,
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 20,
  xxl: 24,
  xxxl: 32,
  huge: 48,
} as const;

export const radius = {
  xs: 6,
  sm: 10,
  md: 14,
  lg: 18,
  xl: 24,
  pill: 999,
} as const;

export const layout = {
  screenPaddingX: spacing.xl,
  controlHeight: 52,
  controlHeightSmall: 40,
  tabBarHeight: 64,
  scanButtonSize: 58,
} as const;

export const motion = {
  fast: 140,
  normal: 220,
  pressScale: 0.97,
  spring: { damping: 18, stiffness: 240, mass: 0.7 },
} as const;

export type Spacing = keyof typeof spacing;
export type Radius = keyof typeof radius;
