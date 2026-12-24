import type { LucideIcon } from 'lucide-react-native';
import ChevronRight from 'lucide-react-native/icons/chevron-right';
import type { ReactNode } from 'react';
import { Pressable, View } from 'react-native';

import { makeStyles, useTheme } from '@/theme';

import { AppText } from './AppText';
import { IconBadge, type IconBadgeProps } from './IconBadge';

export interface ListRowProps {
  title: string;
  subtitle?: string;
  icon?: LucideIcon;
  tone?: IconBadgeProps['tone'];
  right?: ReactNode;
  onPress?: () => void;
  onLongPress?: () => void;
  showChevron?: boolean;
  testID?: string;
  accessibilityHint?: string;
}

export function ListRow({
  title,
  subtitle,
  icon,
  tone,
  right,
  onPress,
  onLongPress,
  showChevron = !!onPress,
  testID,
  accessibilityHint,
}: ListRowProps) {
  const styles = useStyles();
  const { colors } = useTheme();
  return (
    <Pressable
      testID={testID}
      disabled={!onPress && !onLongPress}
      onPress={onPress}
      onLongPress={onLongPress}
      accessibilityRole={onPress ? 'button' : undefined}
      accessibilityLabel={subtitle ? `${title}, ${subtitle}` : title}
      accessibilityHint={accessibilityHint}
      style={({ pressed }) => [styles.row, pressed && styles.pressed]}
    >
      {icon ? <IconBadge icon={icon} tone={tone} size={36} /> : null}
      <View style={styles.text}>
        <AppText variant="callout" numberOfLines={2}>
          {title}
        </AppText>
        {subtitle ? (
          <AppText variant="footnote" color="textSecondary" numberOfLines={2}>
            {subtitle}
          </AppText>
        ) : null}
      </View>
      {right}
      {showChevron ? <ChevronRight size={18} color={colors.textTertiary} /> : null}
    </Pressable>
  );
}

const useStyles = makeStyles((t) => ({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: t.spacing.md,
    paddingVertical: t.spacing.md,
    minHeight: 52,
  },
  pressed: { opacity: 0.6 },
  text: { flex: 1, gap: t.spacing.xxs },
}));
