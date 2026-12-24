import { View } from 'react-native';

import { AppText } from '@/components/common';
import { makeStyles } from '@/theme';
import type { Nutrients } from '@/types/nutrition';
import { formatDecimal, formatInteger } from '@/utils/format';

export interface NutrientGridProps {
  nutrients: Nutrients;
  /** Show sugar and sodium when available (packaged foods). */
  showExtended?: boolean;
}

/** Calories plus macros for a serving, recalculated by the parent on every change. */
export function NutrientGrid({ nutrients, showExtended = false }: NutrientGridProps) {
  const styles = useStyles();
  const cells: { label: string; value: string; color: 'calories' | 'protein' | 'carbs' | 'fat' | 'fiber' | 'textSecondary' }[] = [
    { label: 'Calories', value: `${formatInteger(nutrients.calories)} kcal`, color: 'calories' },
    { label: 'Protein', value: `${formatDecimal(nutrients.protein)} g`, color: 'protein' },
    { label: 'Carbs', value: `${formatDecimal(nutrients.carbs)} g`, color: 'carbs' },
    { label: 'Fat', value: `${formatDecimal(nutrients.fat)} g`, color: 'fat' },
    { label: 'Fiber', value: `${formatDecimal(nutrients.fiber)} g`, color: 'fiber' },
  ];
  if (showExtended && nutrients.sugar != null) {
    cells.push({ label: 'Sugar', value: `${formatDecimal(nutrients.sugar)} g`, color: 'textSecondary' });
  }
  if (showExtended && nutrients.sodium != null) {
    cells.push({ label: 'Sodium', value: `${formatInteger(nutrients.sodium)} mg`, color: 'textSecondary' });
  }

  return (
    <View style={styles.grid}>
      {cells.map((cell) => (
        <View key={cell.label} style={styles.cell} accessible accessibilityLabel={`${cell.label} ${cell.value}`}>
          <AppText variant="caption" color="textSecondary">
            {cell.label}
          </AppText>
          <AppText variant="callout" weight="semibold" color={cell.color} tabular>
            {cell.value}
          </AppText>
        </View>
      ))}
    </View>
  );
}

const useStyles = makeStyles((t) => ({
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: t.spacing.sm },
  cell: {
    flexGrow: 1,
    flexBasis: '30%',
    padding: t.spacing.md,
    borderRadius: t.radius.md,
    backgroundColor: t.colors.surfaceMuted,
    gap: t.spacing.xxs,
  },
}));
