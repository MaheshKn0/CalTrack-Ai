import { zodResolver } from '@hookform/resolvers/zod';
import { useLocalSearchParams, useRouter } from 'expo-router';
import SearchX from 'lucide-react-native/icons/search-x';
import Trash2 from 'lucide-react-native/icons/trash-2';
import { Controller, useForm, useWatch } from 'react-hook-form';
import { Keyboard, View } from 'react-native';
import { z } from 'zod';

import { showAlert } from '@/components/dialog';
import { AppText, Button, Card, Chip, EmptyState, Screen, SectionHeader, Skeleton } from '@/components/common';
import { FormNumberField, FormTextField } from '@/components/form';
import { useDeleteMyFood, useMyFood, useSaveMyFood } from '@/features/my-foods/queries';
import { scaleNutrients, toPer100 } from '@/features/nutrition/engine';
import { unitName } from '@/features/nutrition/units';
import { haptics } from '@/services/haptics';
import { showToast } from '@/services/toast';
import { makeStyles } from '@/theme';
import type { FoodItem, UnitKey } from '@/types/nutrition';
import { reportError } from '@/utils/errors';

const SERVING_UNITS = ['serving', 'bowl', 'plate', 'piece', 'cup', 'glass'] as const satisfies readonly UnitKey[];
type ServingUnitKey = (typeof SERVING_UNITS)[number];

const amount = (label: string, max: number) =>
  z.number({ error: `Enter ${label}` }).min(0, 'Cannot be negative').max(max, `Must be ${max} or less`);

const schema = z.object({
  name: z.string().trim().min(1, 'Give your food a name').max(60, 'Keep it under 60 characters'),
  unit: z.enum(SERVING_UNITS),
  servingGrams: z.number({ error: 'Enter the weight' }).positive('Must be more than 0').max(5000, 'Must be 5,000 g or less'),
  calories: amount('calories', 10000),
  protein: amount('protein', 1000),
  carbs: amount('carbs', 1000),
  fat: amount('fat', 1000),
  fiber: amount('fiber', 500),
});
type MyFoodInput = z.infer<typeof schema>;

const round1 = (n: number) => Math.round(n * 10) / 10;

function valuesFromFood(food: FoodItem): MyFoodInput {
  const unit = (SERVING_UNITS as readonly string[]).includes(food.defaultUnit)
    ? (food.defaultUnit as ServingUnitKey)
    : 'serving';
  const grams = food.units.find((u) => u.key === food.defaultUnit)?.grams ?? 100;
  const n = scaleNutrients(food.per100, grams);
  return {
    name: food.name,
    unit,
    servingGrams: round1(grams),
    calories: Math.round(n.calories),
    protein: round1(n.protein),
    carbs: round1(n.carbs),
    fat: round1(n.fat),
    fiber: round1(n.fiber),
  };
}

const EMPTY: MyFoodInput = {
  name: '',
  unit: 'bowl',
  servingGrams: 200,
  calories: Number.NaN,
  protein: Number.NaN,
  carbs: Number.NaN,
  fat: Number.NaN,
  fiber: 0,
};

/** Create (`/my-foods/new`) or edit a saved home-made food. */
export default function MyFoodScreen() {
  const { id, name } = useLocalSearchParams<{ id: string; name?: string }>();
  const isNew = !id || id === 'new';
  const food = useMyFood(isNew ? undefined : id);
  const router = useRouter();

  // A name typed in food search carries over when saving it as a new food.
  if (isNew) return <MyFoodForm initial={{ ...EMPTY, name: typeof name === 'string' ? name.trim().slice(0, 60) : '' }} />;
  if (food.isPending) {
    return (
      <Screen topInset={false}>
        <Skeleton height={52} />
        <Skeleton height={200} />
      </Screen>
    );
  }
  if (!food.data) {
    return (
      <Screen topInset={false} bottomInset>
        <EmptyState
          icon={SearchX}
          title="Food not found"
          description="It may have been deleted."
          action={{ label: 'Go back', onPress: () => router.back() }}
        />
      </Screen>
    );
  }
  return <MyFoodForm food={food.data} initial={valuesFromFood(food.data)} />;
}

function MyFoodForm({ food, initial }: { food?: FoodItem; initial: MyFoodInput }) {
  const styles = useStyles();
  const router = useRouter();
  const save = useSaveMyFood();
  const remove = useDeleteMyFood();
  const { control, handleSubmit, setValue } = useForm<MyFoodInput>({
    resolver: zodResolver(schema),
    defaultValues: initial,
    mode: 'onTouched',
  });
  const unit = useWatch({ control, name: 'unit' });

  const submit = handleSubmit(
    async (values) => {
      try {
        await save.mutateAsync({
          id: food?.id,
          barcode: food?.barcode,
          brand: food?.brand,
          name: values.name,
          origin: 'custom',
          per100: toPer100(
            { calories: values.calories, protein: values.protein, carbs: values.carbs, fat: values.fat, fiber: values.fiber },
            values.servingGrams,
          ),
          units: [{ key: values.unit, grams: values.servingGrams }],
          defaultUnit: values.unit,
          defaultQuantity: 1,
        });
        haptics.success();
        showToast(food ? 'Food updated' : `${values.name.trim()} saved to My Foods`);
        router.back();
      } catch (error) {
        haptics.error();
        reportError(error, 'Save My Food');
      }
    },
    () => haptics.error(),
  );

  const confirmDelete = () =>
    food &&
    showAlert('Delete this food?', `${food.name} will be removed from My Foods. Diary entries stay as they are.`, [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Delete',
        style: 'destructive',
        onPress: () =>
          remove.mutate(food.id, {
            onSuccess: () => {
              haptics.success();
              showToast(`${food.name} deleted`);
              router.back();
            },
            onError: (e) => reportError(e, 'Delete My Food'),
          }),
      },
    ]);

  return (
    <Screen
      topInset={false}
      bottomInset
      testID="my-food-form"
      footer={
        <>
          <Button
            label={food ? 'Save changes' : 'Save to My Foods'}
            onPress={() => {
              Keyboard.dismiss();
              submit();
            }}
            loading={save.isPending}
            fullWidth
            testID="my-food-save"
          />
          {food ? <Button label="Delete food" icon={Trash2} variant="danger" onPress={confirmDelete} fullWidth /> : null}
        </>
      }
    >
      <AppText variant="subhead" color="textSecondary">
        Save a home-made dish once with its values per serving. Then just type its name in search, or add it from
        My Foods, for any meal.
      </AppText>

      <Card style={styles.card}>
        <FormTextField control={control} name="name" label="Food name" placeholder="e.g. Mom's chicken curry" testID="my-food-name" />
      </Card>

      <View style={styles.section}>
        <SectionHeader title="One serving" description="How you usually eat it, and what it weighs." />
        <Card style={styles.card}>
          <Controller
            control={control}
            name="unit"
            render={({ field }) => (
              <View style={styles.chips} accessibilityRole="radiogroup" accessibilityLabel="Serving unit">
                {SERVING_UNITS.map((u) => (
                  <Chip key={u} label={`1 ${unitName(u)}`} selected={field.value === u} onPress={() => field.onChange(u)} />
                ))}
              </View>
            )}
          />
          <FormNumberField
            control={control}
            name="servingGrams"
            label={`Weight of 1 ${unitName(unit)}`}
            suffix="g"
            decimal
            testID="my-food-grams"
          />
        </Card>
      </View>

      <View style={styles.section}>
        <SectionHeader title={`Nutrition for 1 ${unitName(unit)}`} />
        <Card style={styles.card}>
          <FormNumberField control={control} name="calories" label="Calories" suffix="kcal" decimal testID="my-food-kcal" />
          <View style={styles.row}>
            <View style={styles.cell}>
              <FormNumberField control={control} name="protein" label="Protein" suffix="g" decimal />
            </View>
            <View style={styles.cell}>
              <FormNumberField control={control} name="carbs" label="Carbs" suffix="g" decimal />
            </View>
          </View>
          <View style={styles.row}>
            <View style={styles.cell}>
              <FormNumberField control={control} name="fat" label="Fat" suffix="g" decimal />
            </View>
            <View style={styles.cell}>
              <FormNumberField control={control} name="fiber" label="Fiber" suffix="g" decimal />
            </View>
          </View>
        </Card>
        <Button
          label="Fill zeros for empty values"
          variant="ghost"
          size="sm"
          onPress={() => {
            for (const key of ['protein', 'carbs', 'fat', 'fiber'] as const) {
              setValue(key, 0, { shouldValidate: true });
            }
          }}
        />
      </View>
    </Screen>
  );
}

const useStyles = makeStyles((t) => ({
  card: { gap: t.spacing.lg },
  section: { gap: t.spacing.md },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: t.spacing.sm },
  row: { flexDirection: 'row', gap: t.spacing.md },
  cell: { flex: 1 },
}));
