import { useRouter } from 'expo-router';
import SearchX from 'lucide-react-native/icons/search-x';
import { useState } from 'react';
import { View } from 'react-native';

import { AppText, Badge, Button, Card, EmptyState, SegmentedControl, Screen } from '@/components/common';
import { NutrientGrid } from '@/components/nutrition/NutrientGrid';
import { QuantityEditor } from '@/components/nutrition/QuantityEditor';
import { MEAL_OPTIONS, MEALS } from '@/constants/meals';
import { saveCustomFood } from '@/database/foods-repository';
import { useFoodDraftStore } from '@/features/food-diary/food-draft.store';
import { useAddEntries } from '@/features/food-diary/queries';
import { entryFromCandidate, isValidServing } from '@/features/food-diary/to-entry';
import { useMealDateParams } from '@/features/food-diary/use-route-context';
import { candidateGrams } from '@/features/food-search/candidates';
import { scaleNutrients } from '@/features/nutrition/engine';
import { haptics } from '@/services/haptics';
import { queryClient, queryKeys } from '@/services/query-client';
import { showToast } from '@/services/toast';
import { makeStyles } from '@/theme';
import type { MealType } from '@/types/nutrition';
import { formatRelativeDay } from '@/utils/date';
import { reportError } from '@/utils/errors';

const SOURCE_LABEL = {
  database: 'Food database',
  custom: 'My foods',
  openfoodfacts: 'Open Food Facts',
  ai: 'AI estimate',
  label: 'Read from label',
  manual: 'Manual entry',
} as const;

export default function AddFoodScreen() {
  const styles = useStyles();
  const router = useRouter();
  const params = useMealDateParams();
  const initial = useFoodDraftStore((s) => s.candidate);
  const [candidate, setCandidate] = useState(initial);
  const [meal, setMeal] = useState<MealType>(params.meal);
  const addEntries = useAddEntries();

  if (!candidate) {
    return (
      <Screen topInset={false} bottomInset>
        <EmptyState
          icon={SearchX}
          title="Nothing to add"
          description="Search for a food or scan one first."
          action={{ label: 'Go back', onPress: () => router.back() }}
        />
      </Screen>
    );
  }

  const grams = candidateGrams(candidate);
  const nutrients = scaleNutrients(candidate.per100, grams);
  const valid = isValidServing(candidate);

  const save = () => {
    addEntries.mutate([entryFromCandidate(candidate, meal, params.date)], {
      onSuccess: async () => {
        haptics.success();
        showToast(`Added to ${MEALS[meal].label.toLowerCase()}`);
        // Cache scanned products so they work offline next time.
        if (candidate.source === 'openfoodfacts' && candidate.barcode) {
          await saveCustomFood({
            name: candidate.name,
            brand: candidate.brand,
            barcode: candidate.barcode,
            origin: 'openfoodfacts',
            per100: candidate.per100,
            units: candidate.units,
            defaultUnit: candidate.unit,
            defaultQuantity: candidate.quantity,
            liquid: candidate.liquid,
          }).catch((e) => reportError(e, 'Cache product'));
          queryClient.invalidateQueries({ queryKey: queryKeys.customFoods });
        }
        router.dismissAll();
      },
      onError: (e) => {
        haptics.error();
        reportError(e, 'Add entry');
      },
    });
  };

  return (
    <Screen
      topInset={false}
      bottomInset
      testID="add-food-screen"
      footer={
        <Button
          label={`Add to ${MEALS[meal].short} · ${Math.round(nutrients.calories)} kcal`}
          onPress={save}
          disabled={!valid}
          loading={addEntries.isPending}
          fullWidth
          testID="add-food-submit"
        />
      }
    >
      <View style={styles.title}>
        <AppText variant="title2">{candidate.name}</AppText>
        {candidate.brand ? (
          <AppText variant="subhead" color="textSecondary">
            {candidate.brand}
          </AppText>
        ) : null}
        <View style={styles.badges}>
          <Badge label={SOURCE_LABEL[candidate.source]} tone={candidate.isEstimate ? 'warning' : 'primary'} />
          {candidate.state ? <Badge label={candidate.state === 'raw' ? 'Raw weight' : 'Cooked'} /> : null}
        </View>
        {candidate.isEstimate ? (
          <AppText variant="footnote" color="warning">
            These values are estimates. Adjust the quantity if the portion looks different.
          </AppText>
        ) : null}
      </View>

      <Card style={styles.section}>
        <QuantityEditor
          quantity={candidate.quantity}
          unit={candidate.unit}
          food={candidate}
          onChange={(quantity, unit) => setCandidate({ ...candidate, quantity, unit })}
          testID="add-quantity"
        />
        <AppText variant="footnote" color="textSecondary">
          = {Math.round(grams)} g · {formatRelativeDay(params.date)}
        </AppText>
      </Card>

      <NutrientGrid nutrients={nutrients} showExtended />

      <View style={styles.section}>
        <AppText variant="footnote" weight="medium" color="textSecondary">
          Meal
        </AppText>
        <SegmentedControl accessibilityLabel="Meal" options={MEAL_OPTIONS} value={meal} onChange={setMeal} testID="add-meal" />
      </View>
    </Screen>
  );
}

const useStyles = makeStyles((t) => ({
  title: { gap: t.spacing.xs },
  badges: { flexDirection: 'row', gap: t.spacing.sm, marginTop: t.spacing.xs },
  section: { gap: t.spacing.md },
}));
