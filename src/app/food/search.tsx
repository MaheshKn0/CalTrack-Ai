import { FlashList } from '@shopify/flash-list';
import { useQuery } from '@tanstack/react-query';
import { useRouter } from 'expo-router';
import Globe from 'lucide-react-native/icons/globe';
import PenLine from 'lucide-react-native/icons/pen-line';
import Search from 'lucide-react-native/icons/search';
import X from 'lucide-react-native/icons/x';
import { useState } from 'react';
import { ActivityIndicator, Pressable, TextInput, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { AppText, Button, Card } from '@/components/common';
import { FoodResultRow } from '@/components/food/FoodResultRow';
import { MEALS } from '@/constants/meals';
import { useFoodDraftStore } from '@/features/food-diary/food-draft.store';
import { useRecentFoods } from '@/features/food-diary/queries';
import { useMealDateParams } from '@/features/food-diary/use-route-context';
import { candidateFromEntry, candidateFromFood, candidateGrams } from '@/features/food-search/candidates';
import { searchFoods } from '@/features/food-search/matcher';
import { parseFoodQuery } from '@/features/food-search/parser';
import { useSearchableFoods } from '@/features/food-search/queries';
import { useScanSessionStore } from '@/features/food-scanner/scan-session.store';
import { scaleNutrients } from '@/features/nutrition/engine';
import { formatServing } from '@/features/nutrition/units';
import { candidateFromProduct, searchProducts } from '@/services/nutrition/open-food-facts';
import { queryKeys } from '@/services/query-client';
import { fontFamily, makeStyles, useTheme } from '@/theme';
import type { FoodCandidate } from '@/types/nutrition';
import { toErrorMessage } from '@/utils/errors';
import { formatInteger } from '@/utils/format';

type Row =
  | { type: 'header'; key: string; title: string }
  | { type: 'food'; key: string; candidate: FoodCandidate; badge?: string }
  | { type: 'multi'; key: string; candidates: FoodCandidate[] }
  | { type: 'online'; key: string }
  | { type: 'message'; key: string; text: string };

const STATE_BADGE = { raw: 'Raw', cooked: 'Cooked' } as const;

export default function FoodSearchScreen() {
  const styles = useStyles();
  const { colors } = useTheme();
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { meal, date } = useMealDateParams();
  const [query, setQuery] = useState('');
  const [onlineQuery, setOnlineQuery] = useState<string | null>(null);
  const foods = useSearchableFoods();
  const recent = useRecentFoods();
  const setCandidate = useFoodDraftStore((s) => s.setCandidate);
  const setTextItems = useScanSessionStore((s) => s.setTextItems);

  const products = useQuery({
    queryKey: queryKeys.productSearch(onlineQuery ?? ''),
    queryFn: () => searchProducts(onlineQuery ?? ''),
    enabled: !!onlineQuery,
    staleTime: 5 * 60_000,
  });

  const openCandidate = (candidate: FoodCandidate) => {
    setCandidate(candidate);
    router.push({ pathname: '/food/add', params: { meal, date } });
  };

  const parsed = parseFoodQuery(query);
  const rows: Row[] = [];

  if (!query.trim()) {
    const recentEntries = recent.data ?? [];
    if (recentEntries.length) {
      rows.push({ type: 'header', key: 'h-recent', title: 'Recent foods' });
      for (const entry of recentEntries) {
        rows.push({ type: 'food', key: `r-${entry.id}`, candidate: candidateFromEntry(entry) });
      }
    } else {
      rows.push({
        type: 'message',
        key: 'hint',
        text: 'Type what you ate, for example “150g cooked rice”, “2 chapathis and 1 cup dal”, “3 boiled eggs” or “250ml milk”.',
      });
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
    rows.push({ type: 'header', key: 'h-results', title: matches.length ? 'Foods' : 'No matching foods' });
    for (const match of matches) {
      rows.push({
        type: 'food',
        key: `f-${match.food.id}`,
        candidate: candidateFromFood(match.food, last),
        badge: match.food.source === 'custom' ? 'My food' : match.food.state ? STATE_BADGE[match.food.state] : undefined,
      });
    }
    rows.push({ type: 'online', key: 'online' });
    if (onlineQuery && products.data) {
      rows.push({
        type: 'header',
        key: 'h-products',
        title: products.data.length ? 'Packaged products (Open Food Facts)' : 'No packaged products found',
      });
      for (const product of products.data) {
        rows.push({
          type: 'food',
          key: `p-${product.barcode}`,
          candidate: candidateFromProduct(product),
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
      case 'message':
        return (
          <AppText variant="subhead" color="textSecondary" style={styles.message}>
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
            badge={item.badge}
            onPress={() => openCandidate(c)}
          />
        );
      }
      case 'multi': {
        const total = item.candidates.reduce((sum, c) => sum + scaleNutrients(c.per100, candidateGrams(c)).calories, 0);
        return (
          <Card style={styles.multi}>
            <AppText variant="callout" weight="semibold">
              {item.candidates.length} foods detected · {formatInteger(total)} kcal
            </AppText>
            {item.candidates.map((c, i) => (
              <AppText key={`${c.name}-${i}`} variant="footnote" color="textSecondary">
                • {c.name}, {formatServing(c.quantity, c.unit, candidateGrams(c))}
              </AppText>
            ))}
            <Button
              label="Review and add all"
              size="sm"
              onPress={() => {
                setTextItems(item.candidates);
                router.push({ pathname: '/scan/review', params: { meal, date } });
              }}
              testID="search-add-all"
            />
          </Card>
        );
      }
      case 'online':
        return (
          <View style={styles.online}>
            {onlineQuery === query.trim() && products.isFetching ? (
              <ActivityIndicator color={colors.primary} />
            ) : (
              <Button
                label="Search packaged products online"
                icon={Globe}
                variant="secondary"
                size="sm"
                onPress={() => setOnlineQuery(query.trim())}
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

  return (
    <View style={styles.root}>
      <View style={styles.searchBar}>
        <Search size={18} color={colors.textTertiary} />
        <TextInput
          value={query}
          onChangeText={setQuery}
          placeholder="e.g. 2 chapathis and 1 cup dal"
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
      </View>
      <AppText variant="caption" color="textSecondary" style={styles.context}>
        Adding to {MEALS[meal].label.toLowerCase()}
      </AppText>
      <FlashList
        data={rows}
        renderItem={renderItem}
        keyExtractor={(row) => row.key}
        getItemType={(row) => row.type}
        keyboardShouldPersistTaps="handled"
        keyboardDismissMode="on-drag"
        contentContainerStyle={{ ...styles.listContent, paddingBottom: insets.bottom + 24 }}
        ListFooterComponent={
          <Button
            label="Can't find it? Enter manually"
            icon={PenLine}
            variant="ghost"
            size="sm"
            onPress={() => router.push({ pathname: '/food/manual', params: { meal, date } })}
            testID="search-manual"
          />
        }
      />
    </View>
  );
}

const useStyles = makeStyles((t) => ({
  root: { flex: 1, backgroundColor: t.colors.background },
  searchBar: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: t.spacing.sm,
    marginHorizontal: t.layout.screenPaddingX,
    marginTop: t.spacing.md,
    paddingHorizontal: t.spacing.lg,
    minHeight: t.layout.controlHeight,
    borderRadius: t.radius.pill,
    backgroundColor: t.colors.surface,
    borderWidth: 1,
    borderColor: t.colors.border,
  },
  input: {
    flex: 1,
    fontFamily,
    fontSize: 16,
    color: t.colors.text,
    paddingVertical: t.spacing.md,
  },
  context: { marginHorizontal: t.layout.screenPaddingX + t.spacing.lg, marginTop: t.spacing.sm },
  listContent: { paddingHorizontal: t.layout.screenPaddingX, paddingTop: t.spacing.md },
  header: { marginTop: t.spacing.md, marginBottom: t.spacing.sm },
  message: { paddingVertical: t.spacing.lg, lineHeight: 21 },
  multi: { gap: t.spacing.sm, marginBottom: t.spacing.md },
  online: { paddingVertical: t.spacing.md, gap: t.spacing.sm, alignItems: 'center' },
}));
