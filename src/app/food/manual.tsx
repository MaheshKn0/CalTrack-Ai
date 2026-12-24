import { zodResolver } from '@hookform/resolvers/zod';
import { useRouter } from 'expo-router';
import { useState } from 'react';
import { Controller, useForm } from 'react-hook-form';
import { View } from 'react-native';
import { z } from 'zod';

import { AppText, Badge, Button, Card, SegmentedControl, Screen, SwitchRow } from '@/components/common';
import { FormNumberField, FormTextField } from '@/components/form';
import { MEAL_OPTIONS, MEALS } from '@/constants/meals';
import { saveCustomFood } from '@/database/foods-repository';
import { useFoodDraftStore } from '@/features/food-diary/food-draft.store';
import { useAddEntries } from '@/features/food-diary/queries';
import { useMealDateParams } from '@/features/food-diary/use-route-context';
import { toPer100 } from '@/features/nutrition/engine';
import { haptics } from '@/services/haptics';
import { queryClient, queryKeys } from '@/services/query-client';
import { showToast } from '@/services/toast';
import { makeStyles } from '@/theme';
import type { MealType } from '@/types/nutrition';
import { reportError } from '@/utils/errors';

const amount = (label: string, max = 5000) =>
  z.number({ error: `Enter ${label}` }).min(0, 'Cannot be negative').max(max, `Must be ${max} or less`);

const manualSchema = z.object({
  name: z.string().trim().min(1, 'Enter a name').max(80),
  brand: z.string().trim().max(60),
  servingGrams: z.number({ error: 'Enter the serving size' }).positive('Must be more than 0').max(5000),
  calories: amount('calories', 10000),
  protein: amount('protein'),
  carbs: amount('carbs'),
  fat: amount('fat'),
  fiber: amount('fiber'),
  sugar: amount('sugar'),
  sodium: amount('sodium', 100000),
  saveToMyFoods: z.boolean(),
});

type ManualInput = z.infer<typeof manualSchema>;

export default function ManualEntryScreen() {
  const styles = useStyles();
  const router = useRouter();
  const params = useMealDateParams();
  const prefill = useFoodDraftStore((s) => s.manualPrefill);
  const setManualPrefill = useFoodDraftStore((s) => s.setManualPrefill);
  const [meal, setMeal] = useState<MealType>(params.meal);
  const barcode = params.barcode ?? prefill?.barcode;
  const addEntries = useAddEntries();

  const { control, handleSubmit, formState } = useForm<ManualInput>({
    resolver: zodResolver(manualSchema),
    mode: 'onTouched',
    defaultValues: {
      name: prefill?.name ?? '',
      brand: prefill?.brand ?? '',
      servingGrams: prefill?.servingGrams ?? 100,
      calories: prefill?.calories ?? Number.NaN,
      protein: prefill?.protein ?? 0,
      carbs: prefill?.carbs ?? 0,
      fat: prefill?.fat ?? 0,
      fiber: prefill?.fiber ?? 0,
      sugar: prefill?.sugar ?? 0,
      sodium: prefill?.sodium ?? 0,
      saveToMyFoods: true,
    },
  });

  const submit = handleSubmit(
    async (values) => {
      const per100 = toPer100(
        {
          calories: values.calories,
          protein: values.protein,
          carbs: values.carbs,
          fat: values.fat,
          fiber: values.fiber,
          sugar: values.sugar,
          sodium: values.sodium,
        },
        values.servingGrams,
      );
      const units = [{ key: 'serving' as const, grams: values.servingGrams }];
      const origin = prefill?.origin === 'label' ? 'label' : 'manual';
      try {
        let foodId: string | undefined;
        if (values.saveToMyFoods || barcode) {
          foodId = await saveCustomFood({
            name: values.name,
            brand: values.brand || undefined,
            barcode,
            origin,
            per100,
            units,
            defaultUnit: 'serving',
            defaultQuantity: 1,
          });
          queryClient.invalidateQueries({ queryKey: queryKeys.customFoods });
        }
        await addEntries.mutateAsync([
          {
            date: params.date,
            meal,
            name: values.name,
            brand: values.brand || undefined,
            foodId,
            source: origin,
            isEstimate: false,
            quantity: 1,
            unit: 'serving',
            grams: values.servingGrams,
            per100,
            units,
            liquid: false,
          },
        ]);
        setManualPrefill(null);
        haptics.success();
        showToast(`Added to ${MEALS[meal].label.toLowerCase()}`);
        router.dismissAll();
      } catch (error) {
        haptics.error();
        reportError(error, 'Manual entry');
      }
    },
    () => haptics.error(),
  );

  return (
    <Screen
      topInset={false}
      bottomInset
      testID="manual-entry-screen"
      footer={<Button label={`Add to ${MEALS[meal].short}`} onPress={submit} loading={formState.isSubmitting} fullWidth />}
    >
      {prefill?.origin === 'label' ? (
        <View style={styles.notice}>
          <Badge label="Read from label by AI" tone="warning" />
          <AppText variant="footnote" color="textSecondary">
            Check every value against the pack before saving.
          </AppText>
        </View>
      ) : null}
      {barcode ? (
        <AppText variant="footnote" color="textSecondary">
          Barcode {barcode} will be saved, so the next scan finds this product offline.
        </AppText>
      ) : null}

      <Card style={styles.card}>
        <FormTextField control={control} name="name" label="Food name" placeholder="e.g. Homemade ragi dosa" />
        <FormTextField control={control} name="brand" label="Brand (optional)" />
        <FormNumberField control={control} name="servingGrams" label="Serving size" suffix="g" decimal />
      </Card>

      <View style={styles.section}>
        <AppText variant="title3">Nutrition per serving</AppText>
        <Card style={styles.card}>
          <FormNumberField control={control} name="calories" label="Calories" suffix="kcal" decimal />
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
          <View style={styles.row}>
            <View style={styles.cell}>
              <FormNumberField control={control} name="sugar" label="Sugar" suffix="g" decimal />
            </View>
            <View style={styles.cell}>
              <FormNumberField control={control} name="sodium" label="Sodium" suffix="mg" decimal />
            </View>
          </View>
        </Card>
      </View>

      <Card style={styles.card}>
        <Controller
          control={control}
          name="saveToMyFoods"
          render={({ field }) => (
            <SwitchRow
              label="Save to my foods"
              description="Find it in search next time"
              value={field.value}
              onValueChange={field.onChange}
            />
          )}
        />
        <View style={styles.section}>
          <AppText variant="footnote" weight="medium" color="textSecondary">
            Meal
          </AppText>
          <SegmentedControl accessibilityLabel="Meal" options={MEAL_OPTIONS} value={meal} onChange={setMeal} />
        </View>
      </Card>
    </Screen>
  );
}

const useStyles = makeStyles((t) => ({
  notice: { gap: t.spacing.xs },
  card: { gap: t.spacing.lg },
  section: { gap: t.spacing.sm },
  row: { flexDirection: 'row', gap: t.spacing.md },
  cell: { flex: 1 },
}));
