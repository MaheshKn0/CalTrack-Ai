import ChefHat from 'lucide-react-native/icons/chef-hat';
import Pencil from 'lucide-react-native/icons/pencil';
import Plus from 'lucide-react-native/icons/plus';
import { Pressable, View } from 'react-native';

import { AppText, PressableScale } from '@/components/common';
import { BRAND_COLORS as C } from '@/constants/brand-mark';
import { scaleNutrients } from '@/features/nutrition/engine';
import { formatServing, gramsFor } from '@/features/nutrition/units';
import { makeStyles, useTheme } from '@/theme';
import type { FoodItem } from '@/types/nutrition';
import { formatDecimal, formatInteger } from '@/utils/format';

export interface MyFoodRowProps {
  food: FoodItem;
  onAdd: () => void;
  onEdit: () => void;
}

/** A saved food with its default serving, plus add and edit actions. */
export function MyFoodRow({ food, onAdd, onEdit }: MyFoodRowProps) {
  const styles = useStyles();
  const { colors, scheme } = useTheme();
  const grams = gramsFor(food.defaultQuantity, food.defaultUnit, food) ?? 0;
  const n = scaleNutrients(food.per100, grams);

  return (
    <Pressable
      onPress={onAdd}
      onLongPress={onEdit}
      accessibilityRole="button"
      accessibilityLabel={`${food.name}, ${formatServing(food.defaultQuantity, food.defaultUnit, grams)}, ${Math.round(n.calories)} calories, ${formatDecimal(n.protein)} grams protein`}
      accessibilityHint="Adds it to your diary. Long press to edit."
      style={({ pressed }) => [styles.row, pressed && styles.pressed]}
      testID={`my-food-${food.id}`}
    >
      <View style={styles.icon}>
        <ChefHat size={18} color={C.green} strokeWidth={2.3} />
      </View>
      <View style={styles.text}>
        <AppText variant="callout" weight="semibold" numberOfLines={1}>
          {food.name}
        </AppText>
        <AppText variant="footnote" color="textSecondary" numberOfLines={1} tabular>
          {formatServing(food.defaultQuantity, food.defaultUnit, grams)} · {formatInteger(n.calories)} kcal ·{' '}
          <AppText variant="footnote" weight="semibold" style={{ color: scheme === 'dark' ? C.lime : C.wordmarkAccent }}>
            {formatDecimal(n.protein)} g P
          </AppText>
        </AppText>
      </View>
      <Pressable onPress={onEdit} accessibilityRole="button" accessibilityLabel={`Edit ${food.name}`} hitSlop={10} style={styles.edit}>
        <Pencil size={16} color={colors.textTertiary} />
      </Pressable>
      <PressableScale
        onPress={onAdd}
        activeScale={0.88}
        accessibilityRole="button"
        accessibilityLabel={`Add ${food.name}`}
        hitSlop={6}
        style={styles.add}
      >
        <Plus size={18} color={C.ink} strokeWidth={2.8} />
      </PressableScale>
    </Pressable>
  );
}

const useStyles = makeStyles((t) => ({
  row: { flexDirection: 'row', alignItems: 'center', gap: t.spacing.md, paddingVertical: t.spacing.md },
  pressed: { opacity: 0.65 },
  icon: {
    width: 40,
    height: 40,
    borderRadius: 13,
    backgroundColor: 'rgba(20, 184, 106, 0.14)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  text: { flex: 1, gap: t.spacing.xxs },
  edit: { padding: t.spacing.xs },
  add: {
    width: 34,
    height: 34,
    borderRadius: 17,
    backgroundColor: C.lime,
    alignItems: 'center',
    justifyContent: 'center',
  },
}));
