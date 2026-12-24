import { Pressable, View } from 'react-native';

import { AppText, Badge } from '@/components/common';
import { makeStyles } from '@/theme';
import { formatDecimal, formatInteger } from '@/utils/format';

export interface FoodResultRowProps {
  title: string;
  subtitle: string;
  calories: number;
  protein: number;
  badge?: string;
  onPress: () => void;
  testID?: string;
}

export function FoodResultRow({ title, subtitle, calories, protein, badge, onPress, testID }: FoodResultRowProps) {
  const styles = useStyles();
  return (
    <Pressable
      testID={testID}
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={`${title}, ${subtitle}, ${Math.round(calories)} calories, ${formatDecimal(protein)} grams protein`}
      style={({ pressed }) => [styles.row, pressed && styles.pressed]}
    >
      <View style={styles.text}>
        <AppText variant="callout" numberOfLines={2}>
          {title}
        </AppText>
        <View style={styles.meta}>
          <AppText variant="footnote" color="textSecondary" numberOfLines={1} style={styles.subtitle}>
            {subtitle}
          </AppText>
          {badge ? <Badge label={badge} /> : null}
        </View>
      </View>
      <View style={styles.values}>
        <AppText variant="callout" weight="semibold" tabular>
          {formatInteger(calories)} kcal
        </AppText>
        <AppText variant="caption" color="protein" tabular>
          {formatDecimal(protein)} g protein
        </AppText>
      </View>
    </Pressable>
  );
}

const useStyles = makeStyles((t) => ({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: t.spacing.md,
    paddingVertical: t.spacing.md,
    paddingHorizontal: t.spacing.lg,
    backgroundColor: t.colors.surface,
    borderRadius: t.radius.md,
    marginBottom: t.spacing.sm,
  },
  pressed: { opacity: 0.7 },
  text: { flex: 1, gap: t.spacing.xxs },
  meta: { flexDirection: 'row', alignItems: 'center', gap: t.spacing.sm },
  subtitle: { flexShrink: 1 },
  values: { alignItems: 'flex-end', gap: t.spacing.xxs },
}));
