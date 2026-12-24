import { useRouter } from 'expo-router';
import { View } from 'react-native';

import { useDeleteEntry, type DaySummary } from '@/features/food-diary/queries';
import { haptics } from '@/services/haptics';
import { showToast } from '@/services/toast';
import { makeStyles } from '@/theme';
import { MEAL_TYPES } from '@/types/nutrition';
import { reportError } from '@/utils/errors';

import { MealSection } from './MealSection';

export interface DayMealsProps {
  date: string;
  summary: DaySummary;
}

/** The four meal sections for a day, with add, edit and delete wired up. */
export function DayMeals({ date, summary }: DayMealsProps) {
  const styles = useStyles();
  const router = useRouter();
  const deleteEntry = useDeleteEntry();

  return (
    <View style={styles.list}>
      {MEAL_TYPES.map((meal) => (
        <MealSection
          key={meal}
          meal={meal}
          entries={summary.byMeal[meal].entries}
          totals={summary.byMeal[meal].totals}
          onAdd={() => router.push({ pathname: '/food/search', params: { meal, date } })}
          onEdit={(entry) => router.push({ pathname: '/food/[id]', params: { id: String(entry.id) } })}
          onDelete={(entry) =>
            deleteEntry.mutate(entry.id, {
              onSuccess: () => {
                haptics.success();
                showToast(`${entry.name} deleted`);
              },
              onError: (e) => reportError(e, 'Delete entry'),
            })
          }
        />
      ))}
    </View>
  );
}

const useStyles = makeStyles((t) => ({
  list: { gap: t.spacing.md },
}));
