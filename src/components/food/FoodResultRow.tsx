import type { LucideIcon } from 'lucide-react-native';
import Check from 'lucide-react-native/icons/check';
import Plus from 'lucide-react-native/icons/plus';
import { ActivityIndicator, Pressable, View } from 'react-native';

import { AppText, Badge, PressableScale } from '@/components/common';
import { BRAND_COLORS as C } from '@/constants/brand-mark';
import { makeStyles, useTheme } from '@/theme';
import { formatDecimal, formatInteger } from '@/utils/format';

export interface FoodResultRowProps {
  title: string;
  subtitle: string;
  calories: number;
  protein: number;
  icon: LucideIcon;
  badge?: string;
  /** Added to the meal during this visit (shows a check). */
  added?: boolean;
  adding?: boolean;
  /** Opens the food to adjust the amount. */
  onPress: () => void;
  /** Adds straight to the meal with the shown amount. */
  onQuickAdd: () => void;
  testID?: string;
}

export function FoodResultRow({
  title,
  subtitle,
  calories,
  protein,
  icon: Icon,
  badge,
  added = false,
  adding = false,
  onPress,
  onQuickAdd,
  testID,
}: FoodResultRowProps) {
  const styles = useStyles();
  const { scheme } = useTheme();
  const accent = scheme === 'dark' ? C.lime : C.wordmarkAccent;

  return (
    <Pressable
      testID={testID}
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={`${title}, ${subtitle}, ${Math.round(calories)} calories, ${formatDecimal(protein)} grams protein`}
      accessibilityHint="Opens it to change the amount"
      style={({ pressed }) => [styles.row, pressed && styles.pressed]}
    >
      <View style={styles.icon}>
        <Icon size={18} color={accent} strokeWidth={2.3} />
      </View>
      <View style={styles.text}>
        <AppText variant="callout" weight="semibold" numberOfLines={2}>
          {title}
        </AppText>
        <View style={styles.meta}>
          <AppText
            variant="footnote"
            color="textSecondary"
            numberOfLines={1}
            style={styles.subtitle}
          >
            {subtitle}
          </AppText>
          {badge ? <Badge label={badge} /> : null}
        </View>
      </View>
      <View style={styles.values}>
        <AppText variant="callout" weight="bold" tabular>
          {formatInteger(calories)}
          <AppText variant="caption" color="textSecondary">
            {' kcal'}
          </AppText>
        </AppText>
        <AppText variant="caption" weight="semibold" tabular style={{ color: accent }}>
          {formatDecimal(protein)} g P
        </AppText>
      </View>
      <PressableScale
        onPress={onQuickAdd}
        disabled={adding}
        activeScale={0.86}
        accessibilityRole="button"
        accessibilityLabel={added ? `Add another ${title}` : `Add ${title}`}
        hitSlop={6}
        style={[styles.add, added && styles.added]}
        testID={testID ? `${testID}-add` : undefined}
      >
        {adding ? (
          <ActivityIndicator size="small" color={C.ink} />
        ) : added ? (
          <Check size={18} color={C.lime} strokeWidth={3} />
        ) : (
          <Plus size={18} color={C.ink} strokeWidth={2.8} />
        )}
      </PressableScale>
    </Pressable>
  );
}

const useStyles = makeStyles((t) => ({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: t.spacing.md,
    paddingVertical: t.spacing.md,
    paddingHorizontal: t.spacing.md,
    marginBottom: t.spacing.sm,
    borderRadius: t.radius.lg,
    backgroundColor: t.colors.surface,
    borderWidth: t.scheme === 'dark' ? 1 : 0,
    borderColor: t.colors.border,
    boxShadow: t.shadows.card,
  },
  pressed: { opacity: 0.7 },
  icon: {
    width: 38,
    height: 38,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: t.scheme === 'dark' ? 'rgba(198, 244, 50, 0.10)' : 'rgba(20, 184, 106, 0.10)',
  },
  text: { flex: 1, gap: t.spacing.xxs },
  meta: { flexDirection: 'row', alignItems: 'center', gap: t.spacing.sm },
  subtitle: { flexShrink: 1 },
  values: { alignItems: 'flex-end', gap: 2 },
  add: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: C.lime,
    alignItems: 'center',
    justifyContent: 'center',
  },
  added: { backgroundColor: C.ink },
}));
