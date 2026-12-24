import Minus from 'lucide-react-native/icons/minus';
import Plus from 'lucide-react-native/icons/plus';
import { Pressable, ScrollView, View } from 'react-native';

import { Chip, NumberField } from '@/components/common';
import { gramsFor, quantityStep, selectableUnits, unitName } from '@/features/nutrition/units';
import { haptics } from '@/services/haptics';
import { makeStyles, useTheme } from '@/theme';
import type { ServingUnit, UnitKey } from '@/types/nutrition';

export interface QuantityEditorProps {
  quantity: number;
  unit: UnitKey;
  food: { units: readonly ServingUnit[]; liquid?: boolean; density?: number };
  onChange: (quantity: number, unit: UnitKey) => void;
  testID?: string;
}

const round = (n: number) => Math.round(n * 100) / 100;

/** Quantity input with +/- steppers and unit chips. Converts the amount when the unit changes. */
export function QuantityEditor({ quantity, unit, food, onChange, testID }: QuantityEditorProps) {
  const styles = useStyles();
  const { colors } = useTheme();
  const step = quantityStep(unit);
  const units = selectableUnits(food);

  const changeUnit = (next: UnitKey) => {
    if (next === unit) return;
    const grams = gramsFor(Number.isFinite(quantity) ? quantity : 0, unit, food) ?? 0;
    const perUnit = gramsFor(1, next, food) ?? 1;
    const converted = next === 'g' || next === 'ml' ? Math.round(grams / perUnit) : round(grams / perUnit);
    onChange(converted > 0 ? converted : next === 'g' || next === 'ml' ? 100 : 1, next);
  };

  const bump = (direction: 1 | -1) => {
    haptics.selection();
    const current = Number.isFinite(quantity) ? quantity : 0;
    onChange(Math.max(0, round(current + direction * step)), unit);
  };

  return (
    <View style={styles.container} testID={testID}>
      <View style={styles.row}>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={`Decrease by ${step}`}
          onPress={() => bump(-1)}
          style={styles.stepper}
        >
          <Minus size={20} color={colors.text} />
        </Pressable>
        <View style={styles.field}>
          <NumberField
            label="Quantity"
            value={quantity}
            decimal
            suffix={unit === 'g' || unit === 'ml' ? unit : unitName(unit, quantity)}
            onChangeValue={(q) => onChange(q, unit)}
            selectTextOnFocus
            testID={testID ? `${testID}-input` : undefined}
          />
        </View>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={`Increase by ${step}`}
          onPress={() => bump(1)}
          style={styles.stepper}
        >
          <Plus size={20} color={colors.text} />
        </Pressable>
      </View>
      {units.length > 1 ? (
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.units}>
          {units.map((u) => {
            const grams = food.units.find((x) => x.key === u)?.grams;
            const label = u === 'g' || u === 'ml' ? u : grams ? `${unitName(u)} · ${Math.round(grams)} g` : unitName(u);
            return <Chip key={u} label={label} selected={u === unit} onPress={() => changeUnit(u)} />;
          })}
        </ScrollView>
      ) : null}
    </View>
  );
}

const useStyles = makeStyles((t) => ({
  container: { gap: t.spacing.md },
  row: { flexDirection: 'row', alignItems: 'flex-end', gap: t.spacing.sm },
  field: { flex: 1 },
  stepper: {
    width: t.layout.controlHeight,
    height: t.layout.controlHeight,
    borderRadius: t.radius.md,
    backgroundColor: t.colors.surfaceMuted,
    alignItems: 'center',
    justifyContent: 'center',
  },
  units: { gap: t.spacing.sm },
}));
