import Trash2 from 'lucide-react-native/icons/trash-2';
import { useState } from 'react';
import { Alert, Pressable, View } from 'react-native';

import { LineChart } from '@/components/charts/LineChart';
import { AppText, Button, Card, NumberField, Screen } from '@/components/common';
import { useDeleteWeight, useSaveWeight, useWeights } from '@/features/activity/queries';
import { useProfile } from '@/features/profile';
import { haptics } from '@/services/haptics';
import { showToast } from '@/services/toast';
import { makeStyles, useTheme } from '@/theme';
import { formatRelativeDay, todayKey } from '@/utils/date';
import { reportError } from '@/utils/errors';
import { formatDecimal } from '@/utils/format';

export default function WeightScreen() {
  const styles = useStyles();
  const { colors } = useTheme();
  const profile = useProfile();
  const weights = useWeights();
  const save = useSaveWeight();
  const remove = useDeleteWeight();
  const today = todayKey();
  const todayLog = weights.data?.find((w) => w.date === today);
  const [value, setValue] = useState(todayLog?.weightKg ?? profile?.weightKg ?? 60);
  const valid = Number.isFinite(value) && value >= 30 && value <= 300;
  const history = weights.data ?? [];
  const points = [...history].reverse().slice(-60);

  return (
    <Screen topInset={false} bottomInset testID="weight-screen">
      <Card style={styles.card}>
        <AppText variant="title3">{"Today's weight"}</AppText>
        <NumberField
          label="Weight"
          suffix="kg"
          decimal
          value={value}
          onChangeValue={setValue}
          error={valid ? undefined : 'Enter a weight between 30 and 300 kg'}
          testID="weight-input"
        />
        <Button
          label={todayLog ? 'Update today' : 'Save'}
          disabled={!valid}
          loading={save.isPending}
          onPress={() =>
            save.mutate(
              { date: today, weightKg: Math.round(value * 10) / 10 },
              {
                onSuccess: () => {
                  haptics.success();
                  showToast('Weight saved · targets updated');
                },
                onError: (e) => reportError(e, 'Save weight'),
              },
            )
          }
          fullWidth
          testID="weight-save"
        />
        <AppText variant="caption" color="textTertiary">
          Your latest weight updates your profile, so calorie and protein targets stay current.
        </AppText>
      </Card>

      {points.length > 1 ? (
        <Card style={styles.card}>
          <AppText variant="title3">Trend</AppText>
          <LineChart
            accessibilityLabel="Weight trend"
            points={points.map((w) => ({ key: w.date, value: w.weightKg }))}
            color={colors.primary}
            formatValue={(v) => `${formatDecimal(v)} kg`}
          />
        </Card>
      ) : null}

      <Card style={styles.card}>
        <AppText variant="title3">History</AppText>
        {history.length === 0 ? (
          <AppText variant="subhead" color="textSecondary">
            No weight logged yet.
          </AppText>
        ) : (
          history.map((w, i) => {
            const previous = history[i + 1];
            const diff = previous ? w.weightKg - previous.weightKg : null;
            return (
              <View key={w.date} style={styles.row}>
                <View style={styles.rowText}>
                  <AppText variant="callout">{formatRelativeDay(w.date)}</AppText>
                  {diff != null ? (
                    <AppText variant="caption" color={diff > 0 ? 'warning' : 'success'}>
                      {diff > 0 ? '+' : ''}
                      {formatDecimal(diff)} kg
                    </AppText>
                  ) : null}
                </View>
                <AppText variant="callout" weight="semibold" tabular>
                  {formatDecimal(w.weightKg)} kg
                </AppText>
                <Pressable
                  accessibilityRole="button"
                  accessibilityLabel={`Delete weight for ${formatRelativeDay(w.date)}`}
                  hitSlop={10}
                  onPress={() =>
                    Alert.alert('Delete this weight?', undefined, [
                      { text: 'Cancel', style: 'cancel' },
                      { text: 'Delete', style: 'destructive', onPress: () => remove.mutate(w.date) },
                    ])
                  }
                >
                  <Trash2 size={16} color={colors.textTertiary} />
                </Pressable>
              </View>
            );
          })
        )}
      </Card>
    </Screen>
  );
}

const useStyles = makeStyles((t) => ({
  card: { gap: t.spacing.md },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: t.spacing.md,
    paddingVertical: t.spacing.sm,
    borderTopWidth: 1,
    borderTopColor: t.colors.border,
  },
  rowText: { flex: 1, gap: t.spacing.xxs },
}));
