import { useRouter } from 'expo-router';
import type { LucideIcon } from 'lucide-react-native';
import ArrowRight from 'lucide-react-native/icons/arrow-right';
import ChefHat from 'lucide-react-native/icons/chef-hat';
import PenLine from 'lucide-react-native/icons/pen-line';
import Plus from 'lucide-react-native/icons/plus';
import ScanBarcode from 'lucide-react-native/icons/scan-barcode';
import Search from 'lucide-react-native/icons/search';
import { Text, View } from 'react-native';

import { BrandCard } from '@/components/brand/BrandCard';
import { ON_DARK } from '@/components/brand/HeroPanel';
import {
  AppText,
  Button,
  Card,
  ListRow,
  PressableScale,
  Screen,
  Skeleton,
} from '@/components/common';
import { SectionTitle } from '@/components/dashboard/SectionTitle';
import { MyFoodRow } from '@/components/food/MyFoodRow';
import { BRAND_COLORS as C } from '@/constants/brand-mark';
import { mealForTime } from '@/constants/meals';
import { useFoodDraftStore } from '@/features/food-diary/food-draft.store';
import { candidateFromFood } from '@/features/food-search/candidates';
import { useMyFoods } from '@/features/my-foods/queries';
import { fontFamily, makeStyles, useTheme } from '@/theme';
import type { FoodItem } from '@/types/nutrition';
import { todayKey } from '@/utils/date';

const QUICK_LIST = 4;

export default function ScanScreen() {
  const styles = useStyles();
  const router = useRouter();
  const myFoods = useMyFoods();
  const setCandidate = useFoodDraftStore((s) => s.setCandidate);
  const meal = mealForTime();
  const date = todayKey();
  const saved = myFoods.data ?? [];

  const addMyFood = (food: FoodItem) => {
    setCandidate(candidateFromFood(food));
    router.push({ pathname: '/food/add', params: { meal, date } });
  };
  const editMyFood = (food: FoodItem) =>
    router.push({ pathname: '/my-foods/[id]', params: { id: food.id } });
  const createMyFood = () => router.push({ pathname: '/my-foods/[id]', params: { id: 'new' } });

  return (
    <Screen title="Add food" subtitle="Scan, Search or Pick your own!" testID="scan-screen">
      <PressableScale
        onPress={() => router.push({ pathname: '/scan/barcode', params: { meal, date } })}
        activeScale={0.98}
        accessibilityRole="button"
        accessibilityLabel="Scan barcode"
        accessibilityHint="Scans a packaged food and loads its nutrition from Open Food Facts"
        testID="scan-barcode"
      >
        <BrandCard style={styles.primary}>
          <View style={styles.primaryIcon}>
            <ScanBarcode size={30} color={C.ink} strokeWidth={2.2} />
          </View>
          <View style={styles.primaryText}>
            <Text style={styles.primaryTitle} maxFontSizeMultiplier={1.3}>
              Scan barcode
            </Text>
            <Text style={styles.primarySubtitle} maxFontSizeMultiplier={1.3}>
              Packaged food: nutrition loads automatically
            </Text>
          </View>
          <ArrowRight size={22} color={C.lime} />
        </BrandCard>
      </PressableScale>

      <View style={styles.tiles}>
        <Tile
          icon={Search}
          title="Search food"
          subtitle="200+ foods and yours"
          onPress={() => router.push({ pathname: '/food/search', params: { meal, date } })}
          testID="scan-search"
        />
      </View>

      <View style={styles.section}>
        <SectionTitle
          title="My Foods"
          meta={saved.length ? `${saved.length} saved` : 'Home-made dishes'}
        />
        {myFoods.isPending ? (
          <Card style={styles.myFoods}>
            <Skeleton height={44} />
            <Skeleton height={44} />
          </Card>
        ) : saved.length === 0 ? (
          <Card style={styles.emptyCard}>
            <View style={styles.emptyIcon}>
              <ChefHat size={26} color={C.green} strokeWidth={2.2} />
            </View>
            <AppText variant="title3" align="center">
              Save your home-made food
            </AppText>
            <AppText variant="subhead" color="textSecondary" align="center">
              Create a dish once, like your sambar or chicken curry. Next time, just type its name
              or tap + to add it to lunch or dinner.
            </AppText>
            <Button
              label="Create My Food"
              icon={Plus}
              onPress={createMyFood}
              testID="scan-create-my-food"
            />
          </Card>
        ) : (
          <Card style={styles.myFoods}>
            {saved.slice(0, QUICK_LIST).map((food, i) => (
              <View key={food.id} style={i > 0 && styles.divider}>
                <MyFoodRow
                  food={food}
                  onAdd={() => addMyFood(food)}
                  onEdit={() => editMyFood(food)}
                />
              </View>
            ))}
            <View style={styles.myFoodsActions}>
              <Button
                label="Create new"
                icon={Plus}
                variant="secondary"
                size="sm"
                onPress={createMyFood}
                style={styles.flex}
              />
              <Button
                label={saved.length > QUICK_LIST ? `See all ${saved.length}` : 'Manage'}
                variant="ghost"
                size="sm"
                onPress={() => router.push({ pathname: '/my-foods', params: { meal, date } })}
                style={styles.flex}
                testID="scan-see-my-foods"
              />
            </View>
          </Card>
        )}
      </View>

      <Card padding="sm">
        <ListRow
          icon={PenLine}
          title="Enter food manually"
          subtitle="Type values for something you ate once"
          onPress={() => router.push({ pathname: '/food/manual', params: { meal, date } })}
          testID="scan-manual"
        />
      </Card>
    </Screen>
  );
}

interface TileProps {
  icon: LucideIcon;
  title: string;
  subtitle: string;
  onPress: () => void;
  testID?: string;
}

function Tile({ icon: Icon, title, subtitle, onPress, testID }: TileProps) {
  const styles = useStyles();
  const { scheme } = useTheme();
  return (
    <PressableScale
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={title}
      accessibilityHint={subtitle}
      style={styles.tile}
      testID={testID}
    >
      <View style={styles.tileIcon}>
        <Icon size={22} color={scheme === 'dark' ? C.lime : C.wordmarkAccent} strokeWidth={2.3} />
      </View>
      <View style={styles.tileText}>
        <AppText variant="callout" weight="semibold">
          {title}
        </AppText>
        <AppText variant="caption" color="textSecondary">
          {subtitle}
        </AppText>
      </View>
      <ArrowRight size={20} color={scheme === 'dark' ? C.lime : C.wordmarkAccent} />
    </PressableScale>
  );
}

const useStyles = makeStyles((t) => ({
  primary: { flexDirection: 'row', alignItems: 'center', gap: t.spacing.lg, padding: t.spacing.xl },
  primaryIcon: {
    width: 60,
    height: 60,
    borderRadius: 20,
    backgroundColor: C.lime,
    alignItems: 'center',
    justifyContent: 'center',
    boxShadow: '0px 0px 18px rgba(198, 244, 50, 0.35)',
  },
  primaryText: { flex: 1, gap: t.spacing.xxs },
  primaryTitle: {
    fontFamily: 'Sora',
    fontSize: 20,
    fontWeight: '800',
    letterSpacing: -0.4,
    color: ON_DARK.primary,
  },
  primarySubtitle: { fontFamily, fontSize: 13, color: ON_DARK.secondary },

  tiles: { flexDirection: 'row', gap: t.spacing.md },
  tile: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: t.spacing.md,
    padding: t.spacing.lg,
    borderRadius: t.radius.xl,
    backgroundColor: t.colors.surface,
    borderWidth: t.scheme === 'dark' ? 1 : 0,
    borderColor: t.colors.border,
    boxShadow: t.shadows.card,
  },
  tileIcon: {
    width: 44,
    height: 44,
    borderRadius: 14,
    backgroundColor: t.scheme === 'dark' ? 'rgba(198, 244, 50, 0.12)' : 'rgba(20, 184, 106, 0.12)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  tileText: { flex: 1, gap: t.spacing.xxs },

  section: { gap: t.spacing.md },
  myFoods: { paddingVertical: t.spacing.xs },
  divider: { borderTopWidth: 1, borderTopColor: t.colors.border },
  myFoodsActions: {
    flexDirection: 'row',
    gap: t.spacing.sm,
    paddingTop: t.spacing.sm,
    paddingBottom: t.spacing.xs,
    borderTopWidth: 1,
    borderTopColor: t.colors.border,
  },
  flex: { flex: 1 },
  emptyCard: { alignItems: 'center', gap: t.spacing.md, paddingVertical: t.spacing.xxl },
  emptyIcon: {
    width: 56,
    height: 56,
    borderRadius: 18,
    backgroundColor: 'rgba(20, 184, 106, 0.14)',
    alignItems: 'center',
    justifyContent: 'center',
  },
}));
