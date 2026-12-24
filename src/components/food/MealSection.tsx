import Plus from 'lucide-react-native/icons/plus';
import Trash2 from 'lucide-react-native/icons/trash-2';
import { Alert, Pressable, View } from 'react-native';

import { AppText, Badge, Card, IconBadge } from '@/components/common';
import { MEALS } from '@/constants/meals';
import { entryNutrients } from '@/features/food-diary/queries';
import { formatServing } from '@/features/nutrition/units';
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
  const { colors } = useTheme();
  const { label, icon } = MEALS[meal];

  const confirmDelete = (entry: DiaryEntry) =>
    Alert.alert('Delete entry?', `Remove ${entry.name} from ${label.toLowerCase()}?`, [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Delete', style: 'destructive', onPress: () => onDelete(entry) },
    ]);

  return (
    <Card style={styles.card} testID={`meal-${meal}`}>
      <View style={styles.header}>
        <IconBadge icon={icon} size={34} />
        <View style={styles.headerText}>
          <AppText variant="title3" accessibilityRole="header">
            {label}
          </AppText>
          <AppText variant="footnote" color="textSecondary" tabular>
            {entries.length
              ? `${formatInteger(totals.calories)} kcal · ${formatDecimal(totals.protein)} g protein`
              : 'Nothing logged yet'}
          </AppText>
        </View>
        <Pressable
          onPress={onAdd}
          accessibilityRole="button"
          accessibilityLabel={`Add food to ${label}`}
          testID={`meal-${meal}-add`}
          style={styles.addButton}
          hitSlop={8}
        >
          <Plus size={20} color={colors.primary} strokeWidth={2.5} />
        </Pressable>
      </View>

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
              <AppText variant="caption" color="protein" tabular>
                {formatDecimal(n.protein)} g protein
              </AppText>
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
    </Card>
  );
}

const useStyles = makeStyles((t) => ({
  card: { gap: t.spacing.sm },
  header: { flexDirection: 'row', alignItems: 'center', gap: t.spacing.md },
  headerText: { flex: 1, gap: t.spacing.xxs },
  addButton: {
    width: 38,
    height: 38,
    borderRadius: 19,
    backgroundColor: t.colors.primarySoft,
    alignItems: 'center',
    justifyContent: 'center',
  },
  entry: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: t.spacing.md,
    paddingVertical: t.spacing.sm + 2,
    borderTopWidth: 1,
    borderTopColor: t.colors.border,
  },
  pressed: { opacity: 0.6 },
  entryText: { flex: 1, gap: t.spacing.xxs },
  entryMeta: { flexDirection: 'row', alignItems: 'center', gap: t.spacing.sm },
  entryValues: { alignItems: 'flex-end', gap: t.spacing.xxs },
  delete: { padding: t.spacing.xs },
}));
