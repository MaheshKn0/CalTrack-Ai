import { Text, View } from 'react-native';

import { HeroPanel, ON_DARK } from '@/components/brand/HeroPanel';
import { ProgressRing } from '@/components/charts/ProgressRing';
import { AnimatedNumber, BrandMark } from '@/components/common';
import { BRAND_COLORS as C } from '@/constants/brand-mark';
import { progressOf } from '@/features/nutrition/engine';
import { fontFamily, makeStyles, useTheme } from '@/theme';
import { formatLongDate, getGreeting } from '@/utils/date';
import { formatInteger } from '@/utils/format';

import { StreakBadge } from './StreakBadge';

const GREETING_EMOJI: Record<string, string> = {
  'Good morning': '☀️',
  'Good afternoon': '🌤️',
  'Good evening': '🌆',
  'Good night': '🌙',
};

export interface HomeHeroProps {
  streak?: { count: number; todayDone: boolean };
  consumed: number;
  target: number;
  /** Estimated calories burned from steps (shown separately, never added). */
  burned: number;
}

/**
 * Dark brand panel at the top of Home: logo and streak, greeting, and the
 * animated calorie ring. Bleeds to the screen edges and under the status bar.
 */
export function HomeHero({ streak, consumed, target, burned }: HomeHeroProps) {
  const styles = useStyles();
  const theme = useTheme();
  const now = new Date();
  const greeting = getGreeting(now);

  const progress = progressOf(consumed, target);
  const percent = Math.round(progress * 100);
  const remaining = Math.round(target - consumed);
  const over = remaining < 0;

  return (
    <HeroPanel testID="home-hero">

      <View style={styles.brandBar}>
        <View style={styles.brand} accessible accessibilityLabel="CalTrack AI">
          <BrandMark size={30} />
          <Text style={styles.wordmark} numberOfLines={1} maxFontSizeMultiplier={1.2}>
            CalTrack <Text style={styles.wordmarkAccent}>AI</Text>
          </Text>
        </View>
        {streak ? <StreakBadge count={streak.count} todayDone={streak.todayDone} /> : null}
      </View>

      <View style={styles.greeting}>
        <Text style={styles.title} accessibilityRole="header" maxFontSizeMultiplier={1.3}>
          {greeting} {GREETING_EMOJI[greeting] ?? ''}
        </Text>
        <Text style={styles.date} maxFontSizeMultiplier={1.3}>
          {formatLongDate(now)}
        </Text>
      </View>

      <View
        style={styles.summary}
        accessible
        accessibilityLabel={`${over ? 'Over target by' : 'Remaining'} ${formatInteger(Math.abs(remaining))} calories. ${formatInteger(consumed)} of ${formatInteger(target)} kilocalories eaten, ${percent} percent.`}
        testID="calorie-summary"
      >
        <ProgressRing
          progress={progress}
          size={140}
          strokeWidth={14}
          color={over ? theme.colors.danger : C.green}
          colorEnd={over ? theme.colors.danger : C.lime}
          trackColor="rgba(255, 255, 255, 0.10)"
        >
          <AnimatedNumber value={percent} suffix="%" style={styles.percent} />
          <Text style={styles.caption} maxFontSizeMultiplier={1.2}>
            of target
          </Text>
        </ProgressRing>

        <View style={styles.info}>
          <Text style={styles.overline} maxFontSizeMultiplier={1.2}>
            {over ? 'OVER TARGET' : 'REMAINING'}
          </Text>
          <AnimatedNumber value={Math.abs(remaining)} style={[styles.metric, over && styles.metricOver]} />
          <Text style={styles.consumed} maxFontSizeMultiplier={1.3}>
            {formatInteger(consumed)} / {formatInteger(target)} kcal
          </Text>
          <View style={styles.burned}>
            <Text style={styles.burnedValue} maxFontSizeMultiplier={1.3}>
              ~{formatInteger(burned)} kcal burned (est.)
            </Text>
            <Text style={styles.burnedNote} maxFontSizeMultiplier={1.3}>
              Not added to your food allowance
            </Text>
          </View>
        </View>
      </View>
    </HeroPanel>
  );
}

const useStyles = makeStyles((t) => ({
  brandBar: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  brand: { flexDirection: 'row', alignItems: 'center', gap: t.spacing.sm, flexShrink: 1 },
  wordmark: {
    fontFamily: 'Sora',
    fontWeight: '800',
    fontSize: 20,
    lineHeight: 26,
    letterSpacing: -0.5,
    color: ON_DARK.primary,
  },
  wordmarkAccent: { fontFamily: 'Sora', fontWeight: '400', color: C.lime },
  greeting: { gap: t.spacing.xxs },
  title: {
    fontFamily,
    fontSize: t.typography.title1.fontSize,
    lineHeight: t.typography.title1.lineHeight,
    fontWeight: t.typography.title1.fontWeight,
    letterSpacing: t.typography.title1.letterSpacing,
    color: ON_DARK.primary,
  },
  date: { fontFamily, fontSize: 14, lineHeight: 20, color: ON_DARK.secondary },
  summary: { flexDirection: 'row', alignItems: 'center', gap: t.spacing.xl },
  percent: {
    fontFamily,
    fontSize: t.typography.title2.fontSize,
    fontWeight: t.typography.title2.fontWeight,
    color: ON_DARK.primary,
    textAlign: 'center',
    minWidth: 72,
  },
  caption: { fontFamily, fontSize: 12, color: ON_DARK.secondary },
  info: { flex: 1, gap: t.spacing.xxs },
  overline: { fontFamily, fontSize: 11, fontWeight: '600', letterSpacing: 0.8, color: ON_DARK.secondary },
  metric: {
    fontFamily,
    fontSize: t.typography.metric.fontSize,
    fontWeight: t.typography.metric.fontWeight,
    letterSpacing: t.typography.metric.letterSpacing,
    color: ON_DARK.primary,
  },
  metricOver: { color: '#FF8A80' },
  consumed: { fontFamily, fontSize: 14, color: ON_DARK.secondary, fontVariant: ['tabular-nums'] },
  burned: { marginTop: t.spacing.sm, gap: 1 },
  burnedValue: { fontFamily, fontSize: 12, fontWeight: '500', color: C.lime },
  burnedNote: { fontFamily, fontSize: 12, color: ON_DARK.tertiary },
}));
