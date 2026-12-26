import { FlashList } from '@shopify/flash-list';
import { useQuery } from '@tanstack/react-query';
import { useRouter } from 'expo-router';
import type { LucideIcon } from 'lucide-react-native';
import ChefHat from 'lucide-react-native/icons/chef-hat';
import Globe from 'lucide-react-native/icons/globe';
import History from 'lucide-react-native/icons/history';
import Package from 'lucide-react-native/icons/package';
import PenLine from 'lucide-react-native/icons/pen-line';
import ScanBarcode from 'lucide-react-native/icons/scan-barcode';
import Search from 'lucide-react-native/icons/search';
import Sparkles from 'lucide-react-native/icons/sparkles';
import Utensils from 'lucide-react-native/icons/utensils';
import X from 'lucide-react-native/icons/x';
import { useState } from 'react';
import { ActivityIndicator, Pressable, ScrollView, Text, TextInput, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { BrandCard } from '@/components/brand/BrandCard';
import { ON_DARK } from '@/components/brand/HeroPanel';
import { AppText, Button, Chip, PressableScale } from '@/components/common';
import { FoodResultRow } from '@/components/food/FoodResultRow';
import { BRAND_COLORS as C } from '@/constants/brand-mark';
import { MEALS } from '@/constants/meals';
import { cacheProductIfNeeded } from '@/features/food-diary/cache-product';
import { useFoodDraftStore } from '@/features/food-diary/food-draft.store';
import { useAddEntries, useRecentFoods } from '@/features/food-diary/queries';
import { entryFromCandidate } from '@/features/food-diary/to-entry';
import { useMealDateParams } from '@/features/food-diary/use-route-context';
import { useScanSessionStore } from '@/features/food-scanner/scan-session.store';
import {
    candidateFromEntry,
    candidateFromFood,
    candidateGrams,
} from '@/features/food-search/candidates';
import { searchFoods } from '@/features/food-search/matcher';
import { parseFoodQuery } from '@/features/food-search/parser';
import { useSearchableFoods } from '@/features/food-search/queries';
import { useMyFoods } from '@/features/my-foods/queries';
import { scaleNutrients } from '@/features/nutrition/engine';
import { formatServing } from '@/features/nutrition/units';
import { haptics } from '@/services/haptics';
import { candidateFromProduct, searchProducts } from '@/services/nutrition/open-food-facts';
import { queryKeys } from '@/services/query-client';
import { showToast } from '@/services/toast';
import { fontFamily, makeStyles, useTheme } from '@/theme';
import { MEAL_TYPES, type FoodCandidate, type MealType } from '@/types/nutrition';
import { formatRelativeDay, todayKey } from '@/utils/date';
import { reportError, toErrorMessage } from '@/utils/errors';
import { formatInteger } from '@/utils/format';

type Row =
  | { type: 'header'; key: string; title: string }
  | { type: 'food'; key: string; candidate: FoodCandidate; icon: LucideIcon; badge?: string }
  | { type: 'multi'; key: string; candidates: FoodCandidate[] }
  | { type: 'online'; key: string }
  | { type: 'empty'; key: string; text: string };

const STATE_BADGE = { raw: 'Raw', cooked: 'Cooked' } as const;
const EXAMPLES = [
  '2 chapathi',
  '1 cup dal',
  '3 boiled eggs',
  '150g rice',
  '1 banana',
  '250ml milk',
];
const MY_FOODS_PREVIEW = 3;

export default function AddFoodScreen() {
  const styles = useStyles();
  const { colors } = useTheme();
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const params = useMealDateParams();
  const date = params.date;
  const [meal, setMeal] = useState<MealType>(params.meal);
  const [query, setQuery] = useState('');
  const [onlineQuery, setOnlineQuery] = useState<string | null>(null);
  const [added, setAdded] = useState<Record<string, true>>({});
  const [adding, setAdding] = useState<string | null>(null);
  const foods = useSearchableFoods();
  const recent = useRecentFoods();
  const myFoods = useMyFoods();
  const addEntries = useAddEntries();
  const setCandidate = useFoodDraftStore((s) => s.setCandidate);
  const setTextItems = useScanSessionStore((s) => s.setTextItems);
  const mealName = MEALS[meal].label.toLowerCase();

  const products = useQuery({
    queryKey: queryKeys.productSearch(onlineQuery ?? ''),
    queryFn: () => searchProducts(onlineQuery ?? ''),
    enabled: !!onlineQuery,
    staleTime: 5 * 60_000,
  });

  const open = (candidate: FoodCandidate) => {
    setCandidate(candidate);
    router.push({ pathname: '/food/add', params: { meal, date } });
  };

  const quickAdd = (key: string, candidate: FoodCandidate) => {
    if (adding) return;
    setAdding(key);
    addEntries.mutate([entryFromCandidate(candidate, meal, date)], {
      onSuccess: () => {
        haptics.success();
        showToast(`${candidate.name} added to ${mealName}`);
        setAdded((a) => ({ ...a, [key]: true }));
        cacheProductIfNeeded(candidate);
      },
      onError: (e) => {
        haptics.error();
        reportError(e, 'Quick add');
      },
      onSettled: () => setAdding(null),
    });
  };

  const trimmed = query.trim();
  const parsed = parseFoodQuery(query);
  /** The food words of the last item, e.g. "chicken curry" from "2 bowls chicken curry". */
  const searchName = parsed[parsed.length - 1]?.text ?? trimmed;
  const rows: Row[] = [];

  if (!trimmed) {
    const mine = (myFoods.data ?? []).slice(0, MY_FOODS_PREVIEW);
    if (mine.length) {
      rows.push({ type: 'header', key: 'h-mine', title: 'My Foods' });
      for (const food of mine) {
        rows.push({
          type: 'food',
          key: `m-${food.id}`,
          candidate: candidateFromFood(food),
          icon: ChefHat,
        });
      }
    }
    const recentEntries = recent.data ?? [];
    if (recentEntries.length) {
      rows.push({ type: 'header', key: 'h-recent', title: 'Recently eaten' });
      for (const entry of recentEntries) {
        rows.push({
          type: 'food',
          key: `r-${entry.id}`,
          candidate: candidateFromEntry(entry),
          icon: History,
        });
      }
    }
  } else {
    if (parsed.length > 1) {
      const candidates = parsed
        .map((p) => {
          const best = searchFoods(p.text, foods, { state: p.state, limit: 1 })[0];
          return best ? candidateFromFood(best.food, p) : null;
        })
        .filter((c): c is FoodCandidate => c != null);
      if (candidates.length > 1) rows.push({ type: 'multi', key: 'multi', candidates });
    }
    const last = parsed[parsed.length - 1];
    const matches = last ? searchFoods(last.text, foods, { state: last.state, limit: 20 }) : [];
    rows.push({
      type: 'header',
      key: 'h-results',
      title: matches.length ? `Foods · ${matches.length}` : 'Foods',
    });
    if (!matches.length) {
      rows.push({
        type: 'empty',
        key: 'none',
        text: `No match for “${last?.text ?? trimmed}” yet. Try another spelling, search products online, or save it as My Food.`,
      });
    }
    for (const match of matches) {
      const mine = match.food.source === 'custom';
      rows.push({
        type: 'food',
        key: `f-${match.food.id}`,
        candidate: candidateFromFood(match.food, last),
        icon: mine ? ChefHat : Utensils,
        badge: mine ? 'My food' : match.food.state ? STATE_BADGE[match.food.state] : undefined,
      });
    }
    rows.push({ type: 'online', key: 'online' });
    if (onlineQuery && products.data) {
      rows.push({
        type: 'header',
        key: 'h-products',
        title: products.data.length ? 'Packaged products' : 'No packaged products found',
      });
      for (const product of products.data) {
        rows.push({
          type: 'food',
          key: `p-${product.barcode}`,
          candidate: candidateFromProduct(product),
          icon: Package,
          badge: 'Product',
        });
      }
    }
  }

  const renderItem = ({ item }: { item: Row }) => {
    switch (item.type) {
      case 'header':
        return (
          <AppText variant="overline" color="textSecondary" style={styles.header}>
            {item.title}
          </AppText>
        );
      case 'empty':
        return (
          <AppText variant="subhead" color="textSecondary" style={styles.empty}>
            {item.text}
          </AppText>
        );
      case 'food': {
        const c = item.candidate;
        const grams = candidateGrams(c);
        const n = scaleNutrients(c.per100, grams);
        return (
          <FoodResultRow
            title={c.brand ? `${c.name} · ${c.brand}` : c.name}
            subtitle={formatServing(c.quantity, c.unit, grams)}
            calories={n.calories}
            protein={n.protein}
            icon={item.icon}
            badge={item.badge}
            added={!!added[item.key]}
            adding={adding === item.key}
            onPress={() => open(c)}
            onQuickAdd={() => quickAdd(item.key, c)}
            testID={`food-row-${item.key}`}
          />
        );
      }
      case 'multi': {
        const total = item.candidates.reduce(
          (sum, c) => sum + scaleNutrients(c.per100, candidateGrams(c)).calories,
          0,
        );
        return (
          <BrandCard style={styles.multi}>
            <View style={styles.multiHeader}>
              <Sparkles size={18} color={C.lime} />
              <Text style={styles.multiTitle}>
                {item.candidates.length} foods · {formatInteger(total)} kcal
              </Text>
            </View>
            {item.candidates.map((c, i) => (
              <Text key={`${c.name}-${i}`} style={styles.multiItem} numberOfLines={1}>
                • {c.name}, {formatServing(c.quantity, c.unit, candidateGrams(c))}
              </Text>
            ))}
            <Button
              label="Review and add all"
              variant="brand"
              size="sm"
              onPress={() => {
                setTextItems(item.candidates);
                router.push({ pathname: '/scan/review', params: { meal, date } });
              }}
              testID="search-add-all"
            />
          </BrandCard>
        );
      }
      case 'online':
        return (
          <View style={styles.online}>
            {onlineQuery === trimmed && products.isFetching ? (
              <ActivityIndicator color={colors.primary} />
            ) : (
              <Button
                label="Search packaged products online"
                icon={Globe}
                variant="secondary"
                size="sm"
                onPress={() => setOnlineQuery(trimmed)}
                testID="search-online"
              />
            )}
            {onlineQuery && products.error ? (
              <AppText variant="footnote" color="danger" align="center">
                {toErrorMessage(products.error)}
              </AppText>
            ) : null}
          </View>
        );
    }
  };

  const listHeader = !trimmed ? (
    <View style={styles.discover}>
      <View style={styles.actions}>
        <QuickAction
          icon={ChefHat}
          label="My Foods"
          onPress={() => router.push({ pathname: '/my-foods', params: { meal, date } })}
        />
        <QuickAction
          icon={ScanBarcode}
          label="Barcode"
          onPress={() => router.push({ pathname: '/scan/barcode', params: { meal, date } })}
        />
        <QuickAction
          icon={PenLine}
          label="Manual"
          onPress={() => router.push({ pathname: '/food/manual', params: { meal, date } })}
        />
      </View>
      <View style={styles.examples}>
        <AppText variant="overline" color="textSecondary">
          Try typing
        </AppText>
        <View style={styles.chips}>
          {EXAMPLES.map((e) => (
            <Chip key={e} label={e} onPress={() => setQuery(e)} />
          ))}
        </View>
      </View>
    </View>
  ) : null;

  return (
    <View style={styles.root}>
      <View style={styles.top}>
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.meals}
        >
          {MEAL_TYPES.map((m) => {
            const { short, icon: Icon } = MEALS[m];
            const selected = m === meal;
            return (
              <Pressable
                key={m}
                onPress={() => {
                  if (selected) return;
                  haptics.selection();
                  setMeal(m);
                }}
                accessibilityRole="radio"
                accessibilityState={{ checked: selected }}
                accessibilityLabel={`Add to ${MEALS[m].label}`}
                style={[styles.meal, selected && styles.mealSelected]}
                testID={`search-meal-${m}`}
              >
                <Icon size={15} color={selected ? C.ink : colors.textSecondary} strokeWidth={2.4} />
                <Text style={[styles.mealText, selected && styles.mealTextSelected]}>{short}</Text>
              </Pressable>
            );
          })}
        </ScrollView>

        <View style={styles.searchBar}>
          <Search size={20} color={colors.textTertiary} />
          <TextInput
            value={query}
            onChangeText={setQuery}
            placeholder="What did you eat?"
            placeholderTextColor={colors.textTertiary}
            style={styles.input}
            autoFocus
            autoCorrect={false}
            returnKeyType="search"
            accessibilityLabel="Search food"
            testID="food-search-input"
            selectionColor={colors.primary}
            cursorColor={colors.primary}
          />
          {query ? (
            <Pressable onPress={() => setQuery('')} accessibilityLabel="Clear search" hitSlop={10}>
              <X size={18} color={colors.textTertiary} />
            </Pressable>
          ) : null}
          <PressableScale
            onPress={() => router.push({ pathname: '/scan/barcode', params: { meal, date } })}
            activeScale={0.88}
            accessibilityRole="button"
            accessibilityLabel="Scan a barcode"
            style={styles.scanButton}
          >
            <ScanBarcode size={18} color={C.ink} strokeWidth={2.4} />
          </PressableScale>
        </View>
        <AppText variant="caption" color="textSecondary" style={styles.context}>
          Adding to {mealName}
          {date !== todayKey() ? ` · ${formatRelativeDay(date)}` : ''} · tap + to add, or a food to
          change the amount
        </AppText>
      </View>

      <FlashList
        data={rows}
        renderItem={renderItem}
        keyExtractor={(row) => row.key}
        getItemType={(row) => row.type}
        keyboardShouldPersistTaps="handled"
        keyboardDismissMode="on-drag"
        contentContainerStyle={{ ...styles.listContent, paddingBottom: insets.bottom + 24 }}
        ListHeaderComponent={listHeader}
        ListFooterComponent={
          trimmed ? (
            <View style={styles.footer}>
              <Button
                label={`Save “${searchName}” as My Food`}
                icon={ChefHat}
                variant="ghost"
                size="sm"
                onPress={() => router.push({ pathname: '/my-foods/[id]', params: { id: 'new', name: searchName } })}
              />
              <Button
                label="Enter values manually"
                icon={PenLine}
                variant="ghost"
                size="sm"
                onPress={() => router.push({ pathname: '/food/manual', params: { meal, date } })}
                testID="search-manual"
              />
            </View>
          ) : null
        }
      />
    </View>
  );
}

function QuickAction({
  icon: Icon,
  label,
  onPress,
}: {
  icon: LucideIcon;
  label: string;
  onPress: () => void;
}) {
  const styles = useStyles();
  const { scheme } = useTheme();
  return (
    <PressableScale
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={label}
      style={styles.action}
    >
      <View style={styles.actionIcon}>
        <Icon size={20} color={scheme === 'dark' ? C.lime : C.wordmarkAccent} strokeWidth={2.3} />
      </View>
      <AppText variant="footnote" weight="semibold">
        {label}
      </AppText>
    </PressableScale>
  );
}

const useStyles = makeStyles((t) => ({
  root: { flex: 1, backgroundColor: t.colors.background },
  top: { gap: t.spacing.md, paddingTop: t.spacing.md, paddingBottom: t.spacing.xs },
  meals: { gap: t.spacing.sm, paddingHorizontal: t.layout.screenPaddingX },
  meal: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: t.spacing.xs + 2,
    paddingHorizontal: t.spacing.lg,
    height: 38,
    borderRadius: t.radius.pill,
    backgroundColor: t.colors.surface,
    borderWidth: 1,
    borderColor: t.colors.border,
  },
  mealSelected: { backgroundColor: C.lime, borderColor: C.lime },
  mealText: { fontFamily, fontSize: 14, fontWeight: '600', color: t.colors.textSecondary },
  mealTextSelected: { color: C.ink },
  searchBar: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: t.spacing.sm,
    marginHorizontal: t.layout.screenPaddingX,
    paddingLeft: t.spacing.lg,
    paddingRight: t.spacing.xs + 2,
    height: 56,
    borderRadius: 28,
    backgroundColor: t.colors.surface,
    borderWidth: 1.5,
    borderColor: t.scheme === 'dark' ? t.colors.borderStrong : 'rgba(20, 184, 106, 0.35)',
    boxShadow: t.shadows.card,
  },
  input: { flex: 1, fontFamily, fontSize: 17, color: t.colors.text, paddingVertical: t.spacing.sm },
  scanButton: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: C.lime,
    alignItems: 'center',
    justifyContent: 'center',
  },
  context: { marginHorizontal: t.layout.screenPaddingX + t.spacing.lg },
  listContent: { paddingHorizontal: t.layout.screenPaddingX, paddingTop: t.spacing.sm },
  header: { marginTop: t.spacing.lg, marginBottom: t.spacing.sm },
  empty: { paddingVertical: t.spacing.md, lineHeight: 21 },
  discover: { gap: t.spacing.xl, paddingTop: t.spacing.sm },
  actions: { flexDirection: 'row', gap: t.spacing.sm },
  action: {
    flex: 1,
    alignItems: 'center',
    gap: t.spacing.sm,
    paddingVertical: t.spacing.md,
    borderRadius: t.radius.lg,
    backgroundColor: t.colors.surface,
    borderWidth: t.scheme === 'dark' ? 1 : 0,
    borderColor: t.colors.border,
    boxShadow: t.shadows.card,
  },
  actionIcon: {
    width: 40,
    height: 40,
    borderRadius: 13,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: t.scheme === 'dark' ? 'rgba(198, 244, 50, 0.12)' : 'rgba(20, 184, 106, 0.12)',
  },
  examples: { gap: t.spacing.sm },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: t.spacing.sm },
  multi: { gap: t.spacing.sm, padding: t.spacing.lg, marginBottom: t.spacing.md },
  multiHeader: { flexDirection: 'row', alignItems: 'center', gap: t.spacing.sm },
  multiTitle: { fontFamily, fontSize: 16, fontWeight: '700', color: ON_DARK.primary },
  multiItem: { fontFamily, fontSize: 13, color: ON_DARK.secondary },
  online: { paddingVertical: t.spacing.md, gap: t.spacing.sm, alignItems: 'center' },
  footer: { paddingTop: t.spacing.sm, alignItems: 'center' },
}));
