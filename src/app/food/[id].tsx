import { useLocalSearchParams, useRouter } from 'expo-router';
import SearchX from 'lucide-react-native/icons/search-x';
import Trash2 from 'lucide-react-native/icons/trash-2';
import { useState } from 'react';
import { View } from 'react-native';

import { showAlert } from '@/components/dialog';
import { AppText, Badge, Button, Card, EmptyState, Screen, SegmentedControl, Skeleton } from '@/components/common';
import { NutrientGrid } from '@/components/nutrition/NutrientGrid';
import { QuantityEditor } from '@/components/nutrition/QuantityEditor';
import { MEAL_OPTIONS } from '@/constants/meals';
import { useDeleteEntry, useEntry, useUpdateEntry } from '@/features/food-diary/queries';
import { scaleNutrients } from '@/features/nutrition/engine';
import { gramsFor } from '@/features/nutrition/units';
import { haptics } from '@/services/haptics';
import { showToast } from '@/services/toast';
import { makeStyles } from '@/theme';
import type { DiaryEntry, MealType, UnitKey } from '@/types/nutrition';
import { formatRelativeDay } from '@/utils/date';
import { reportError } from '@/utils/errors';

export default function EditEntryScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const entryId = Number(id);
  const entry = useEntry(entryId);
  const router = useRouter();

  if (entry.isPending) {
    return (
      <Screen topInset={false}>
        <Skeleton height={28} width="60%" />
        <Skeleton height={120} />
      </Screen>
    );
  }
  if (!entry.data) {
    return (
      <Screen topInset={false} bottomInset>
        <EmptyState
          icon={SearchX}
          title="Entry not found"
          description="It may have been deleted."
          action={{ label: 'Go back', onPress: () => router.back() }}
        />
      </Screen>
    );
  }
  return <EditForm entry={entry.data} />;
}

function EditForm({ entry }: { entry: DiaryEntry }) {
  const styles = useStyles();
  const router = useRouter();
  const [quantity, setQuantity] = useState(entry.quantity);
  const [unit, setUnit] = useState<UnitKey>(entry.unit);
  const [meal, setMeal] = useState<MealType>(entry.meal);
  const update = useUpdateEntry();
  const remove = useDeleteEntry();

  const grams = gramsFor(quantity, unit, entry) ?? 0;
  const nutrients = scaleNutrients(entry.per100, grams);
  const valid = Number.isFinite(quantity) && quantity > 0 && grams > 0;
  const changed = quantity !== entry.quantity || unit !== entry.unit || meal !== entry.meal;

  const save = () =>
    update.mutate(
      { id: entry.id, update: { meal, quantity, unit, grams, date: entry.date } },
      {
        onSuccess: () => {
          haptics.success();
          showToast('Entry updated');
          router.back();
        },
        onError: (e) => reportError(e, 'Update entry'),
      },
    );

  const confirmDelete = () =>
    showAlert('Delete entry?', `Remove ${entry.name} from your diary?`, [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Delete',
        style: 'destructive',
        onPress: () =>
          remove.mutate(entry.id, {
            onSuccess: () => {
              haptics.success();
              showToast(`${entry.name} deleted`);
              router.back();
            },
            onError: (e) => reportError(e, 'Delete entry'),
          }),
      },
    ]);

  return (
    <Screen
      topInset={false}
      bottomInset
      testID="edit-entry-screen"
      footer={
        <>
          <Button label="Save changes" onPress={save} disabled={!valid || !changed} loading={update.isPending} fullWidth />
          <Button label="Delete entry" icon={Trash2} variant="danger" onPress={confirmDelete} fullWidth />
        </>
      }
    >
      <View style={styles.title}>
        <AppText variant="title2">{entry.name}</AppText>
        <AppText variant="subhead" color="textSecondary">
          {formatRelativeDay(entry.date)}
          {entry.brand ? ` · ${entry.brand}` : ''}
        </AppText>
        {entry.isEstimate ? <Badge label="Estimate" tone="warning" /> : null}
      </View>

      <Card style={styles.section}>
        <QuantityEditor
          quantity={quantity}
          unit={unit}
          food={entry}
          onChange={(q, u) => {
            setQuantity(q);
            setUnit(u);
          }}
          testID="edit-quantity"
        />
        <AppText variant="footnote" color="textSecondary">
          = {Math.round(grams)} g
        </AppText>
      </Card>

      <NutrientGrid nutrients={nutrients} showExtended />

      <View style={styles.section}>
        <AppText variant="footnote" weight="medium" color="textSecondary">
          Meal
        </AppText>
        <SegmentedControl accessibilityLabel="Meal" options={MEAL_OPTIONS} value={meal} onChange={setMeal} />
      </View>
    </Screen>
  );
}

const useStyles = makeStyles((t) => ({
  title: { gap: t.spacing.xs },
  section: { gap: t.spacing.md },
}));
