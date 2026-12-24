import type { LucideIcon } from 'lucide-react-native';
import { View } from 'react-native';

import { type ColorTokens, makeStyles, useTheme } from '@/theme';
import { withAlpha } from '@/utils/color';

type BadgeTone = Extract<
  keyof ColorTokens,
  'primary' | 'calories' | 'protein' | 'carbs' | 'fat' | 'fiber' | 'water' | 'steps'
>;

export interface IconBadgeProps {
  icon: LucideIcon;
  tone?: BadgeTone;
  size?: number;
}

/** Icon on a softly tinted rounded square. */
export function IconBadge({ icon: Icon, tone = 'primary', size = 40 }: IconBadgeProps) {
  const styles = useStyles();
  const { colors } = useTheme();
  const color = colors[tone];

  return (
    <View
      importantForAccessibility="no-hide-descendants"
      style={[
        styles.badge,
        {
          width: size,
          height: size,
          borderRadius: size * 0.32,
          backgroundColor: withAlpha(color, 0.14),
        },
      ]}
    >
      <Icon size={size * 0.5} color={color} strokeWidth={2.25} />
    </View>
  );
}

const useStyles = makeStyles(() => ({
  badge: { alignItems: 'center', justifyContent: 'center' },
}));
