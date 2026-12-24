import { Image } from 'expo-image';
import { useRouter } from 'expo-router';
import Camera from 'lucide-react-native/icons/camera';
import CircleAlert from 'lucide-react-native/icons/circle-alert';
import Database from 'lucide-react-native/icons/database';
import Trash2 from 'lucide-react-native/icons/trash-2';
import { useState } from 'react';
import { useShallow } from 'zustand/react/shallow';
import { Pressable, Switch, TextInput, View } from 'react-native';

import { AppText, Badge, Button, Card, EmptyState, Screen, SegmentedControl, Skeleton } from '@/components/common';
import { NutrientGrid } from '@/components/nutrition/NutrientGrid';
import { QuantityEditor } from '@/components/nutrition/QuantityEditor';
import { MEAL_OPTIONS, MEALS } from '@/constants/meals';
import { useAddEntries } from '@/features/food-diary/queries';
import { entryFromCandidate, isValidServing } from '@/features/food-diary/to-entry';
import { useMealDateParams } from '@/features/food-diary/use-route-context';
import { candidateGrams } from '@/features/food-search/candidates';
import { type ReviewItem, useScanSessionStore } from '@/features/food-scanner/scan-session.store';
import { scaleNutrients, sumNutrients } from '@/features/nutrition/engine';
import { haptics } from '@/services/haptics';
import { showToast } from '@/services/toast';
import { fontFamily, makeStyles, useTheme } from '@/theme';
import type { MealType } from '@/types/nutrition';
import { reportError } from '@/utils/errors';
import { formatInteger } from '@/utils/format';

export default function ReviewScreen() {
  const styles = useStyles();
  const router = useRouter();
  const params = useMealDateParams();
  const [meal, setMeal] = useState<MealType>(params.meal);
  const { status, source, imageUri, items, notes, error } = useScanSessionStore(
    useShallow((s) => ({ status: s.status, source: s.source, imageUri: s.imageUri, items: s.items, notes: s.notes, error: s.error })),
  );
  const addEntries = useAddEntries();

  const included = items.filter((i) => i.include && isValidServing(i.candidate));
  const total = sumNutrients(included.map((i) => scaleNutrients(i.candidate.per100, candidateGrams(i.candidate))));

  const addAll = () =>
    addEntries.mutate(
      included.map((i) => entryFromCandidate(i.candidate, meal, params.date)),
      {
        onSuccess: () => {
          haptics.success();
          showToast(`${included.length} item${included.length === 1 ? '' : 's'} added to ${MEALS[meal].label.toLowerCase()}`);
          router.dismissAll();
        },
        onError: (e) => {
          haptics.error();
          reportError(e, 'Add reviewed items');
        },
      },
    );

  return (
    <Screen
      topInset={false}
      bottomInset
      testID="scan-review-screen"
      footer={
        status === 'ready' ? (
          <Button
            label={
              included.length
                ? `Add ${included.length} to ${MEALS[meal].short} · ${formatInteger(total.calories)} kcal`
                : 'Select at least one item'
            }
            onPress={addAll}
            disabled={!included.length}
            loading={addEntries.isPending}
            fullWidth
            testID="review-add"
          />
        ) : undefined
      }
    >
      {imageUri ? <Image source={{ uri: imageUri }} style={styles.photo} contentFit="cover" accessibilityLabel="Your meal photo" /> : null}

      {status === 'analyzing' ? (
        <View style={styles.list} accessibilityLiveRegion="polite" accessibilityLabel="Analyzing your photo">
          <AppText variant="callout" color="textSecondary">
            Identifying foods and estimating portions…
          </AppText>
          {[0, 1].map((i) => (
            <Card key={i} style={styles.skeleton}>
              <Skeleton height={20} width="50%" />
              <Skeleton height={52} />
              <Skeleton height={60} />
            </Card>
          ))}
        </View>
      ) : null}

      {status === 'error' ? (
        <Card padding="none">
          <EmptyState
            icon={CircleAlert}
            title="Analysis failed"
            description={error ?? 'Something went wrong.'}
            action={{ label: 'Try another photo', onPress: () => router.back() }}
          />
        </Card>
      ) : null}

      {status === 'ready' ? (
        <>
          {source === 'photo' ? (
            <View style={styles.notice}>
              <Badge label="AI estimate" tone="warning" />
              <AppText variant="footnote" color="textSecondary">
                Values are estimated from the photo, not measured. Check each food and adjust the amount.
                {notes ? ` ${notes}` : ''}
              </AppText>
            </View>
          ) : null}

          {items.length === 0 ? (
            <Card padding="none">
              <EmptyState icon={Camera} title="No items left" description="Go back and scan again." />
            </Card>
          ) : (
            <View style={styles.list}>
              {items.map((item) => (
                <ReviewCard key={item.key} item={item} />
              ))}
            </View>
          )}

          <Card style={styles.mealCard}>
            <AppText variant="footnote" weight="medium" color="textSecondary">
              Add to meal
            </AppText>
            <SegmentedControl accessibilityLabel="Meal" options={MEAL_OPTIONS} value={meal} onChange={setMeal} />
            <NutrientGrid nutrients={total} />
          </Card>
        </>
      ) : null}
    </Screen>
  );
}

function ReviewCard({ item }: { item: ReviewItem }) {
  const styles = useStyles();
  const { colors } = useTheme();
  const updateCandidate = useScanSessionStore((s) => s.updateCandidate);
  const toggleItem = useScanSessionStore((s) => s.toggleItem);
  const removeItem = useScanSessionStore((s) => s.removeItem);
  const applyDb = useScanSessionStore((s) => s.applyDatabaseValues);
  const { candidate } = item;
  const grams = candidateGrams(candidate);
  const nutrients = scaleNutrients(candidate.per100, grams);

  return (
    <Card style={[styles.item, !item.include && styles.excluded]}>
      <View style={styles.itemHeader}>
        <TextInput
          value={candidate.name}
          onChangeText={(name) => updateCandidate(item.key, { name })}
          style={styles.nameInput}
          accessibilityLabel="Food name"
          selectionColor={colors.primary}
        />
        <Switch
          value={item.include}
          onValueChange={() => toggleItem(item.key)}
          accessibilityLabel={`Include ${candidate.name}`}
          trackColor={{ false: colors.borderStrong, true: colors.primary }}
          thumbColor={colors.surface}
        />
        <Pressable
          onPress={() => removeItem(item.key)}
          accessibilityRole="button"
          accessibilityLabel={`Remove ${candidate.name}`}
          hitSlop={10}
        >
          <Trash2 size={18} color={colors.textTertiary} />
        </Pressable>
      </View>

      <View style={styles.meta}>
        {item.portionDescription ? (
          <AppText variant="footnote" color="textSecondary">
            Seen: {item.portionDescription}
          </AppText>
        ) : null}
        {item.confidence ? (
          <Badge label={`${item.confidence} confidence`} tone={item.confidence === 'high' ? 'primary' : 'warning'} />
        ) : null}
        {item.usingDbValues ? <Badge label="Database values" tone="primary" /> : null}
      </View>

      <QuantityEditor
        quantity={candidate.quantity}
        unit={candidate.unit}
        food={candidate}
        onChange={(quantity, unit) => updateCandidate(item.key, { quantity, unit })}
      />
      <NutrientGrid nutrients={nutrients} />

      {item.dbMatch && !item.usingDbValues ? (
        <Button
          label={`Use database values for ${item.dbMatch.name}`}
          icon={Database}
          variant="secondary"
          size="sm"
          onPress={() => applyDb(item.key)}
        />
      ) : null}
    </Card>
  );
}

const useStyles = makeStyles((t) => ({
  photo: { width: '100%', height: 220, borderRadius: t.radius.lg, backgroundColor: t.colors.surfaceMuted },
  list: { gap: t.spacing.md },
  skeleton: { gap: t.spacing.md },
  notice: { gap: t.spacing.xs },
  item: { gap: t.spacing.md },
  excluded: { opacity: 0.5 },
  itemHeader: { flexDirection: 'row', alignItems: 'center', gap: t.spacing.sm },
  nameInput: {
    flex: 1,
    fontFamily,
    fontSize: 17,
    fontWeight: '600',
    color: t.colors.text,
    paddingVertical: t.spacing.xs,
    borderBottomWidth: 1,
    borderBottomColor: t.colors.border,
  },
  meta: { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', gap: t.spacing.sm },
  mealCard: { gap: t.spacing.md },
}));
