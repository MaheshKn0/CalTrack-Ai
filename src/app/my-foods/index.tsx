import { useRouter } from 'expo-router';
import ChefHat from 'lucide-react-native/icons/chef-hat';
import Plus from 'lucide-react-native/icons/plus';
import Search from 'lucide-react-native/icons/search';
import { useState } from 'react';
import { TextInput, View } from 'react-native';

import { AppText, Button, Card, EmptyState, Screen, Skeleton } from '@/components/common';
import { MyFoodRow } from '@/components/food/MyFoodRow';
import { useFoodDraftStore } from '@/features/food-diary/food-draft.store';
import { useMealDateParams } from '@/features/food-diary/use-route-context';
import { candidateFromFood } from '@/features/food-search/candidates';
import { searchFoods } from '@/features/food-search/matcher';
import { useMyFoods } from '@/features/my-foods/queries';
import { fontFamily, makeStyles, useTheme } from '@/theme';
import type { FoodItem } from '@/types/nutrition';

/** All saved home-made foods: tap to add to a meal, long press or pencil to edit. */
export default function MyFoodsScreen() {
  const styles = useStyles();
  const { colors } = useTheme();
  const router = useRouter();
  const { meal, date } = useMealDateParams();
  const foods = useMyFoods();
  const setCandidate = useFoodDraftStore((s) => s.setCandidate);
  const [query, setQuery] = useState('');

  const all = foods.data ?? [];
  const shown = query.trim() ? searchFoods(query, all, { limit: 100 }).map((m) => m.food) : all;

  const add = (food: FoodItem) => {
    setCandidate(candidateFromFood(food));
    router.push({ pathname: '/food/add', params: { meal, date } });
  };
  const edit = (food: FoodItem) => router.push({ pathname: '/my-foods/[id]', params: { id: food.id } });
  const create = () => router.push({ pathname: '/my-foods/[id]', params: { id: 'new' } });

  return (
    <Screen
      topInset={false}
      bottomInset
      testID="my-foods-screen"
      footer={<Button label="Create a food" icon={Plus} onPress={create} fullWidth testID="my-foods-create" />}
    >
      {foods.isPending ? (
        <Card style={styles.list}>
          <Skeleton height={44} />
          <Skeleton height={44} />
        </Card>
      ) : all.length === 0 ? (
        <Card padding="none">
          <EmptyState
            icon={ChefHat}
            title="No saved foods yet"
            description="Save your home-made dishes once, like your sambar or chicken curry. Then add them to any meal in one tap."
            action={{ label: 'Create your first food', onPress: create }}
          />
        </Card>
      ) : (
        <>
          <View style={styles.search}>
            <Search size={18} color={colors.textTertiary} />
            <TextInput
              value={query}
              onChangeText={setQuery}
              placeholder="Search my foods"
              placeholderTextColor={colors.textTertiary}
              style={styles.input}
              accessibilityLabel="Search my foods"
              selectionColor={colors.primary}
              cursorColor={colors.primary}
            />
          </View>
          <Card style={styles.list}>
            {shown.length ? (
              shown.map((food, i) => (
                <View key={food.id} style={i > 0 && styles.divider}>
                  <MyFoodRow food={food} onAdd={() => add(food)} onEdit={() => edit(food)} />
                </View>
              ))
            ) : (
              <AppText variant="subhead" color="textSecondary" style={styles.none}>
                No saved food matches “{query}”.
              </AppText>
            )}
          </Card>
          <AppText variant="footnote" color="textTertiary" align="center">
            Tip: your saved foods also show up when you search for food.
          </AppText>
        </>
      )}
    </Screen>
  );
}

const useStyles = makeStyles((t) => ({
  search: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: t.spacing.sm,
    paddingHorizontal: t.spacing.lg,
    minHeight: t.layout.controlHeight,
    borderRadius: t.radius.pill,
    backgroundColor: t.colors.surface,
    borderWidth: 1,
    borderColor: t.colors.border,
  },
  input: { flex: 1, fontFamily, fontSize: 16, color: t.colors.text, paddingVertical: t.spacing.md },
  list: { paddingVertical: t.spacing.xs },
  divider: { borderTopWidth: 1, borderTopColor: t.colors.border },
  none: { paddingVertical: t.spacing.lg },
}));
