import Plus from 'lucide-react-native/icons/plus';
import Trash2 from 'lucide-react-native/icons/trash-2';
import { Pressable, StyleSheet, View } from 'react-native';

import { showAlert } from '@/components/dialog';
import { AppText, Badge, Card, PressableScale } from '@/components/common';
import { BRAND_COLORS as C } from '@/constants/brand-mark';
import { MEALS } from '@/constants/meals';
import { entryNutrients } from '@/features/food-diary/queries';
import { formatServing } from '@/features/nutrition/units';
import { haptics } from '@/services/haptics';
import { makeStyles, useTheme } from '@/theme';
import type { DiaryEntry, MealType, Nutrients } from '@/types/nutrition';
import { formatDecimal, formatInteger } from '@/utils/format';

export interface MealSectionProps {
  meal: MealType;
  entries: DiaryEntry[];
  totals: Nutrients;
  onAdd: () => void;
  onEdit: (entry: DiaryEntry) => void;
  onDelete: (entry: DiaryEntry) => void;
}

export function MealSection({ meal, entries, totals, onAdd, onEdit, onDelete }: MealSectionProps) {
  const styles = useStyles();
  const { colors, scheme } = useTheme();
  const { label, icon: Icon } = MEALS[meal];
  const logged = entries.length > 0;
  // Brand green is too light for small text on white; use the deeper brand green there.
  const accentText = scheme === 'dark' ? C.lime : C.wordmarkAccent;

  const confirmDelete = (entry: DiaryEntry) =>
    showAlert('Delete entry?', `Remove ${entry.name} from ${label.toLowerCase()}?`, [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Delete', style: 'destructive', onPress: () => onDelete(entry) },
    ]);

  return (
    <Card style={styles.card} padding="none" testID={`meal-${meal}`}>
      {/* Brand accent strip: lit once something is logged. */}
      <View style={[styles.accent, logged && styles.accentLogged]} />

      <View style={styles.header}>
        <View style={[styles.icon, logged && styles.iconLogged]}>
          <Icon size={18} color={logged ? C.green : colors.textTertiary} strokeWidth={2.3} />
        </View>
        <View style={styles.headerText}>
          <AppText variant="title3" accessibilityRole="header">
            {label}
          </AppText>
          <AppText variant="footnote" color="textSecondary" tabular>
            {logged
              ? `${entries.length} item${entries.length === 1 ? '' : 's'} · ${formatDecimal(totals.protein)} g protein`
              : 'Tap + to add food'}
          </AppText>
        </View>
        {logged ? (
          <View style={styles.kcal}>
            <AppText variant="title3" tabular>
              {formatInteger(totals.calories)}
            </AppText>
            <AppText variant="caption" color="textSecondary">
              kcal
            </AppText>
          </View>
        ) : null}
        <PressableScale
          onPress={() => {
            haptics.tap();
            onAdd();
          }}
          accessibilityRole="button"
          accessibilityLabel={`Add food to ${label}`}
          testID={`meal-${meal}-add`}
          activeScale={0.88}
          hitSlop={8}
          style={styles.add}
        >
          <Plus size={20} color={C.ink} strokeWidth={2.8} />
        </PressableScale>
      </View>

      {logged ? (
        <View style={styles.entries}>
          {entries.map((entry) => {
            const n = entryNutrients(entry);
            return (
              <Pressable
                key={entry.id}
                onPress={() => onEdit(entry)}
                onLongPress={() => confirmDelete(entry)}
                accessibilityRole="button"
                accessibilityLabel={`${entry.name}, ${formatServing(entry.quantity, entry.unit)}, ${Math.round(n.calories)} calories, ${formatDecimal(n.protein)} grams protein`}
                accessibilityHint="Opens the entry to edit. Long press to delete."
                style={({ pressed }) => [styles.entry, pressed && styles.pressed]}
                testID={`entry-${entry.id}`}
              >
                <View style={styles.dot} />
                <View style={styles.entryText}>
                  <AppText variant="callout" numberOfLines={1}>
                    {entry.name}
                  </AppText>
                  <View style={styles.entryMeta}>
                    <AppText variant="footnote" color="textSecondary" numberOfLines={1}>
                      {formatServing(entry.quantity, entry.unit, entry.grams)}
                    </AppText>
                    {entry.isEstimate ? <Badge label="Estimate" tone="warning" /> : null}
                  </View>
                </View>
                <View style={styles.entryValues}>
                  <AppText variant="callout" weight="semibold" tabular>
                    {formatInteger(n.calories)} kcal
                  </AppText>
                  <View style={styles.proteinPill}>
                    <AppText
                      variant="caption"
                      weight="semibold"
                      tabular
                      style={{ color: accentText }}
                    >
                      {formatDecimal(n.protein)} g P
                    </AppText>
                  </View>
                </View>
                <Pressable
                  onPress={() => confirmDelete(entry)}
                  accessibilityRole="button"
                  accessibilityLabel={`Delete ${entry.name}`}
                  hitSlop={10}
                  style={styles.delete}
                >
                  <Trash2 size={16} color={colors.textTertiary} />
                </Pressable>
              </Pressable>
            );
          })}
        </View>
      ) : null}
    </Card>
  );
}

const useStyles = makeStyles((t) => ({
  card: { overflow: 'hidden' },
  accent: {
    position: 'absolute',
    left: 0,
    top: 0,
    bottom: 0,
    width: 4,
    backgroundColor: t.colors.border,
  },
  accentLogged: { backgroundColor: C.green },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: t.spacing.md,
    paddingVertical: t.spacing.md + 2,
    paddingLeft: t.spacing.lg + 2,
    paddingRight: t.spacing.md,
  },
  icon: {
    width: 40,
    height: 40,
    borderRadius: 13,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: t.colors.surfaceMuted,
  },
  iconLogged: { backgroundColor: 'rgba(20, 184, 106, 0.14)' },
  headerText: { flex: 1, gap: t.spacing.xxs },
  kcal: { alignItems: 'flex-end' },
  add: {
    width: 38,
    height: 38,
    borderRadius: 19,
    backgroundColor: C.lime,
    alignItems: 'center',
    justifyContent: 'center',
    boxShadow: '0px 4px 10px rgba(198, 244, 50, 0.35)',
  },
  entries: {
    marginLeft: t.spacing.lg + 2,
    marginRight: t.spacing.md,
    borderTopWidth: 1,
    borderTopColor: t.colors.border,
  },
  entry: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: t.spacing.md,
    paddingVertical: t.spacing.md,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: t.colors.border,
  },
  pressed: { opacity: 0.6 },
  dot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: C.lime,
    borderWidth: 1.5,
    borderColor: C.green,
  },
  entryText: { flex: 1, gap: t.spacing.xxs },
  entryMeta: { flexDirection: 'row', alignItems: 'center', gap: t.spacing.sm },
  entryValues: { alignItems: 'flex-end', gap: t.spacing.xs },
  proteinPill: {
    paddingHorizontal: t.spacing.sm,
    paddingVertical: 1,
    borderRadius: t.radius.pill,
    backgroundColor: t.scheme === 'dark' ? 'rgba(198, 244, 50, 0.12)' : 'rgba(20, 184, 106, 0.12)',
  },
  delete: { padding: t.spacing.xs },
}));

