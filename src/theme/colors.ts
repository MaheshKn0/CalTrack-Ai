/**
 * Semantic color tokens. Components must use these names, never raw hex values,
 * so light and dark themes stay consistent.
 */
export interface ColorTokens {
  background: string;
  surface: string;
  surfaceMuted: string;
  surfacePressed: string;
  border: string;
  borderStrong: string;

  text: string;
  textSecondary: string;
  textTertiary: string;
  textInverse: string;

  primary: string;
  primaryPressed: string;
  primarySoft: string;
  onPrimary: string;

  success: string;
  warning: string;
  danger: string;
  dangerSoft: string;

  /** Nutrient accents, shared by rings, bars and charts. */
  calories: string;
  protein: string;
  carbs: string;
  fat: string;
  fiber: string;
  water: string;
  steps: string;

  overlay: string;
  shadow: string;
}

export const lightColors: ColorTokens = {
  background: '#F4F5F7',
  surface: '#FFFFFF',
  surfaceMuted: '#EEF0F3',
  surfacePressed: '#E5E8EC',
  border: '#E3E6EA',
  borderStrong: '#C9CED5',

  text: '#0E1116',
  textSecondary: '#5B636E',
  textTertiary: '#8A929C',
  textInverse: '#FFFFFF',

  primary: '#047857',
  primaryPressed: '#065F46',
  primarySoft: '#E1F3EB',
  onPrimary: '#FFFFFF',

  success: '#059669',
  warning: '#D97706',
  danger: '#DC2626',
  dangerSoft: '#FDECEC',

  calories: '#EA580C',
  protein: '#4F46E5',
  carbs: '#D97706',
  fat: '#DB2777',
  fiber: '#0D9488',
  water: '#0284C7',
  steps: '#7C3AED',

  overlay: 'rgba(14, 17, 22, 0.45)',
  shadow: 'rgba(16, 24, 40, 0.08)',
};

export const darkColors: ColorTokens = {
  background: '#0A0B0D',
  surface: '#15171B',
  surfaceMuted: '#1D2025',
  surfacePressed: '#262A30',
  border: '#24272D',
  borderStrong: '#363B43',

  text: '#F3F4F6',
  textSecondary: '#A3AAB4',
  textTertiary: '#6E7682',
  textInverse: '#0E1116',

  primary: '#34D399',
  primaryPressed: '#10B981',
  primarySoft: 'rgba(52, 211, 153, 0.14)',
  onPrimary: '#03291B',

  success: '#34D399',
  warning: '#FBBF24',
  danger: '#F87171',
  dangerSoft: 'rgba(248, 113, 113, 0.14)',

  calories: '#FB923C',
  protein: '#818CF8',
  carbs: '#FBBF24',
  fat: '#F472B6',
  fiber: '#2DD4BF',
  water: '#38BDF8',
  steps: '#A78BFA',

  overlay: 'rgba(0, 0, 0, 0.6)',
  shadow: 'rgba(0, 0, 0, 0)',
};
