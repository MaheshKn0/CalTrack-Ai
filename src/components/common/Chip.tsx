import type { LucideIcon } from 'lucide-react-native';
import { Pressable } from 'react-native';

import { haptics } from '@/services/haptics';
import { makeStyles, useTheme } from '@/theme';

import { AppText } from './AppText';

export interface ChipProps {
  label: string;
  onPress: () => void;
  selected?: boolean;
  icon?: LucideIcon;
  testID?: string;
}

export function Chip({ label, onPress, selected = false, icon: Icon, testID }: ChipProps) {
  const styles = useStyles();
  const { colors } = useTheme();
  return (
    <Pressable
      testID={testID}
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityState={{ selected }}
      onPress={() => {
        haptics.selection();
        onPress();
      }}
      style={({ pressed }) => [styles.chip, selected && styles.selected, pressed && styles.pressed]}
    >
      {Icon ? <Icon size={14} color={selected ? colors.onPrimary : colors.textSecondary} /> : null}
      <AppText variant="footnote" weight="medium" style={{ color: selected ? colors.onPrimary : colors.text }}>
        {label}
      </AppText>
    </Pressable>
  );
}

const useStyles = makeStyles((t) => ({
  chip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: t.spacing.xs,
    paddingHorizontal: t.spacing.md,
    paddingVertical: t.spacing.sm,
    borderRadius: t.radius.pill,
    backgroundColor: t.colors.surfaceMuted,
    borderWidth: 1,
    borderColor: t.colors.border,
  },
  selected: { backgroundColor: t.colors.primary, borderColor: t.colors.primary },
  pressed: { opacity: 0.7 },
}));
