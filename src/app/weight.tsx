import { useIsFocused } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import Minus from 'lucide-react-native/icons/minus';
import Pencil from 'lucide-react-native/icons/pencil';
import Plus from 'lucide-react-native/icons/plus';
import Trash2 from 'lucide-react-native/icons/trash-2';
import TrendingDown from 'lucide-react-native/icons/trending-down';
import TrendingUp from 'lucide-react-native/icons/trending-up';
import { useState } from 'react';
import { Pressable, Text, View } from 'react-native';

import { HeroNavBar } from '@/components/brand/HeroNavBar';
import { HeroPanel, ON_DARK } from '@/components/brand/HeroPanel';
import { LineChart } from '@/components/charts/LineChart';
import {
    AnimatedNumber,
    AppText,
    Button,
    Card,
    NumberPromptModal,
    PressableScale,
    Screen,
} from '@/components/common';
import { SectionTitle } from '@/components/dashboard/SectionTitle';
import { showAlert } from '@/components/dialog';
import { BRAND_COLORS as C } from '@/constants/brand-mark';
import { useDeleteWeight, useSaveWeight, useWeights } from '@/features/activity/queries';
import { useProfile } from '@/features/profile';
import { haptics } from '@/services/haptics';
import { showToast } from '@/services/toast';
import { fontFamily, makeStyles, useTheme } from '@/theme';
import { formatRelativeDay, formatShortDate, fromDateKey, todayKey } from '@/utils/date';
import { reportError } from '@/utils/errors';
import { formatDecimal } from '@/utils/format';

const MIN_KG = 30;
const MAX_KG = 300;
const round1 = (n: number) => Math.round(n * 10) / 10;

export default function WeightScreen() {
  const styles = useStyles();
  const { colors, scheme } = useTheme();
  const focused = useIsFocused();
  const profile = useProfile();
  const weights = useWeights();
  const save = useSaveWeight();
  const remove = useDeleteWeight();
  const today = todayKey();
  const history = weights.data ?? [];
  const todayLog = history.find((w) => w.date === today);
  const [value, setValue] = useState(todayLog?.weightKg ?? profile?.weightKg ?? 60);
  const [typing, setTyping] = useState(false);
  const accent = scheme === 'dark' ? C.lime : C.wordmarkAccent;

  const current = history[0]?.weightKg ?? profile?.weightKg ?? value;
  const first = history[history.length - 1];
  const change = first && history.length > 1 ? current - first.weightKg : null;
  const points = [...history].reverse().slice(-60);

  const bump = (delta: number) => {
    haptics.selection();
    setValue((v) => Math.min(MAX_KG, Math.max(MIN_KG, round1(v + delta))));
  };

  const onSave = () =>
    save.mutate(
      { date: today, weightKg: round1(value) },
      {
        onSuccess: () => {
          haptics.success();
          showToast('Weight saved · targets updated');
        },
        onError: (e) => reportError(e, 'Save weight'),
      },
    );

  return (
    <Screen bottomInset testID="weight-screen">
      {focused ? <StatusBar style="light" /> : null}
      <HeroPanel glow={{ x: 0.2, y: 0 }}>
        <HeroNavBar
          title="Weight"
          subtitle={`${history.length} entr${history.length === 1 ? 'y' : 'ies'} logged`}
        />
        <View style={styles.heroRow}>
          <View>
            <Text style={styles.overline}>CURRENT</Text>
            <View style={styles.kgRow}>
              <AnimatedNumber value={current} decimals={1} style={styles.kg} />
              <Text style={styles.kgUnit}>kg</Text>
            </View>
          </View>
          {change != null && first ? (
            <View style={[styles.change, change <= 0 ? styles.changeDown : styles.changeUp]}>
              {change <= 0 ? (
                <TrendingDown size={15} color={C.ink} />
              ) : (
                <TrendingUp size={15} color="#FFFFFF" />
              )}
              <Text style={[styles.changeText, change <= 0 && styles.changeTextDark]}>
                {change > 0 ? '+' : ''}
                {formatDecimal(change)} kg since {formatShortDate(fromDateKey(first.date))}
              </Text>
            </View>
          ) : null}
        </View>
        {points.length > 1 ? (
          <LineChart
            accessibilityLabel="Weight trend"
            points={points.map((w) => ({ key: w.date, value: w.weightKg }))}
            color={C.lime}
            height={120}
            labelColor={ON_DARK.secondary}
            dotFill={C.ink}
            formatValue={(v) => `${formatDecimal(v)} kg`}
          />
        ) : (
          <Text style={styles.hint}>
            Log your weight on two different days to see your trend here.
          </Text>
        )}
      </HeroPanel>

      <View style={styles.section}>
        <SectionTitle
          title={todayLog ? "Update today's weight" : "Log today's weight"}
          meta={formatRelativeDay(today)}
        />
        <Card style={styles.logCard}>
          <View style={styles.stepper}>
            <Pressable
              onPress={() => bump(-0.1)}
              accessibilityRole="button"
              accessibilityLabel="Decrease by 0.1 kilograms"
              hitSlop={6}
              style={[styles.round, styles.roundMuted]}
            >
              <Minus size={22} color={colors.text} strokeWidth={2.6} />
            </Pressable>
            <Pressable
              onPress={() => setTyping(true)}
              accessibilityRole="adjustable"
              accessibilityLabel={`Weight ${formatDecimal(value)} kilograms`}
              accessibilityHint="Double tap to type a value"
              accessibilityActions={[{ name: 'increment' }, { name: 'decrement' }]}
              onAccessibilityAction={(e) =>
                bump(e.nativeEvent.actionName === 'increment' ? 0.1 : -0.1)
              }
              style={styles.valueBox}
              testID="weight-value"
            >
              <View style={styles.valueRow}>
                <AppText variant="metric" tabular>
                  {formatDecimal(value)}
                </AppText>
                <AppText variant="callout" color="textSecondary">
                  kg
                </AppText>
              </View>
              <View style={styles.typeHint}>
                <Pencil size={11} color={colors.textTertiary} />
                <AppText variant="caption" color="textTertiary">
                  tap to type
                </AppText>
              </View>
            </Pressable>
            <PressableScale
              onPress={() => bump(0.1)}
              activeScale={0.9}
              accessibilityRole="button"
              accessibilityLabel="Increase by 0.1 kilograms"
              hitSlop={6}
              style={[styles.round, styles.roundLime]}
            >
              <Plus size={22} color={C.ink} strokeWidth={2.8} />
            </PressableScale>
          </View>
          <Button
            label={todayLog ? 'Update weight' : 'Save weight'}
            onPress={onSave}
            loading={save.isPending}
            disabled={todayLog?.weightKg === round1(value)}
            fullWidth
            testID="weight-save"
          />
          <AppText variant="caption" color="textTertiary" align="center">
            Your latest weight updates your profile, so calorie and protein targets stay current.
          </AppText>
        </Card>
      </View>

      <View style={styles.section}>
        <SectionTitle
          title="History"
          meta={history.length ? `${history.length} logged` : undefined}
        />
        <Card style={styles.history}>
          {history.length === 0 ? (
            <AppText variant="subhead" color="textSecondary" style={styles.empty}>
              No weight logged yet. Your first entry will appear here.
            </AppText>
          ) : (
            history.map((w, i) => {
              const previous = history[i + 1];
              const diff = previous ? round1(w.weightKg - previous.weightKg) : null;
              return (
                <View key={w.date} style={[styles.historyRow, i > 0 && styles.divider]}>
                  <View style={styles.historyText}>
                    <AppText variant="callout" weight="semibold">
                      {formatRelativeDay(w.date)}
                    </AppText>
                    <AppText variant="caption" color="textTertiary">
                      {w.date}
                    </AppText>
                  </View>
                  {diff != null && diff !== 0 ? (
                    <View
                      style={[
                        styles.diffPill,
                        {
                          backgroundColor:
                            diff < 0 ? 'rgba(20, 184, 106, 0.12)' : 'rgba(217, 119, 6, 0.12)',
                        },
                      ]}
                    >
                      <AppText
                        variant="caption"
                        weight="semibold"
                        tabular
                        style={{ color: diff < 0 ? accent : colors.warning }}
                      >
                        {diff > 0 ? '+' : ''}
                        {formatDecimal(diff)}
                      </AppText>
                    </View>
                  ) : null}
                  <AppText variant="callout" weight="bold" tabular style={styles.historyKg}>
                    {formatDecimal(w.weightKg)} kg
                  </AppText>
                  <Pressable
                    accessibilityRole="button"
                    accessibilityLabel={`Delete weight for ${formatRelativeDay(w.date)}`}
                    hitSlop={10}
                    onPress={() =>
                      showAlert(
                        'Delete this weight?',
                        `${formatDecimal(w.weightKg)} kg on ${formatRelativeDay(w.date)}`,
                        [
                          { text: 'Cancel', style: 'cancel' },
                          {
                            text: 'Delete',
                            style: 'destructive',
                            onPress: () => remove.mutate(w.date),
                          },
                        ],
                      )
                    }
                  >
                    <Trash2 size={16} color={colors.textTertiary} />
                  </Pressable>
                </View>
              );
            })
          )}
        </Card>
      </View>

      <NumberPromptModal
        visible={typing}
        title="Today's weight"
        label="Weight"
        suffix="kg"
        decimal
        initialValue={value}
        min={MIN_KG}
        max={MAX_KG}
        onCancel={() => setTyping(false)}
        onSubmit={(v) => {
          setTyping(false);
          setValue(round1(v));
        }}
      />
    </Screen>
  );
}

const useStyles = makeStyles((t) => ({
  heroRow: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    justifyContent: 'space-between',
    gap: t.spacing.md,
    flexWrap: 'wrap',
  },
  overline: {
    fontFamily,
    fontSize: 11,
    fontWeight: '600',
    letterSpacing: 0.8,
    color: ON_DARK.secondary,
  },
  kgRow: { flexDirection: 'row', alignItems: 'baseline', gap: t.spacing.xs },
  kg: {
    fontFamily: 'Sora',
    fontSize: 46,
    fontWeight: '800',
    letterSpacing: -1.4,
    color: ON_DARK.primary,
  },
  kgUnit: { fontFamily, fontSize: 16, fontWeight: '600', color: ON_DARK.secondary },
  change: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: t.spacing.md,
    paddingVertical: t.spacing.xs + 2,
    borderRadius: t.radius.pill,
    marginBottom: t.spacing.sm,
  },
  changeDown: { backgroundColor: C.lime },
  changeUp: { backgroundColor: 'rgba(255, 154, 26, 0.30)' },
  changeText: { fontFamily, fontSize: 12, fontWeight: '700', color: '#FFFFFF' },
  changeTextDark: { color: C.ink },
  hint: { fontFamily, fontSize: 14, color: ON_DARK.secondary },
  section: { gap: t.spacing.md },
  logCard: { gap: t.spacing.lg, paddingVertical: t.spacing.xl },
  stepper: { flexDirection: 'row', alignItems: 'center', gap: t.spacing.sm },
  round: {
    width: 52,
    height: 52,
    borderRadius: 26,
    alignItems: 'center',
    justifyContent: 'center',
  },
  roundMuted: { backgroundColor: t.colors.surfaceMuted },
  roundLime: { backgroundColor: C.lime },
  valueBox: { flex: 1, alignItems: 'center', gap: t.spacing.xxs },
  valueRow: { flexDirection: 'row', alignItems: 'baseline', gap: t.spacing.xs },
  typeHint: { flexDirection: 'row', alignItems: 'center', gap: 3 },
  history: { paddingVertical: t.spacing.xs },
  empty: { paddingVertical: t.spacing.md },
  historyRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: t.spacing.md,
    paddingVertical: t.spacing.md,
  },
  divider: { borderTopWidth: 1, borderTopColor: t.colors.border },
  historyText: { flex: 1, gap: 2 },
  diffPill: { paddingHorizontal: t.spacing.sm, paddingVertical: 2, borderRadius: t.radius.pill },
  historyKg: { minWidth: 64, textAlign: 'right' },
}));
