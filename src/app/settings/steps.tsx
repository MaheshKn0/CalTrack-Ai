import { useIsFocused } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import type { LucideIcon } from 'lucide-react-native';
import ExternalLink from 'lucide-react-native/icons/external-link';
import Footprints from 'lucide-react-native/icons/footprints';
import HeartPulse from 'lucide-react-native/icons/heart-pulse';
import Lightbulb from 'lucide-react-native/icons/lightbulb';
import RefreshCw from 'lucide-react-native/icons/refresh-cw';
import Smartphone from 'lucide-react-native/icons/smartphone';
import Zap from 'lucide-react-native/icons/zap';
import { useEffect, useState } from 'react';
import { Text, View } from 'react-native';

import { HeroNavBar } from '@/components/brand/HeroNavBar';
import { HeroPanel, ON_DARK } from '@/components/brand/HeroPanel';
import { ProgressRing } from '@/components/charts/ProgressRing';
import { AnimatedNumber, AppText, Button, Card, Screen } from '@/components/common';
import { SectionTitle } from '@/components/dashboard/SectionTitle';
import { showAlert } from '@/components/dialog';
import { BRAND_COLORS as C } from '@/constants/brand-mark';
import { useActivity } from '@/features/activity/queries';
import {
    connectHealthConnect,
    disconnectHealthConnect,
    syncSteps,
    useStepSyncStore,
} from '@/features/activity/step-sync';
import { progressOf } from '@/features/nutrition/engine';
import { useProfile } from '@/features/profile';
import { haptics } from '@/services/haptics';
import {
    getHealthConnectAvailability,
    type HealthConnectAvailability,
    openHealthConnect,
    openHealthConnectInPlayStore,
} from '@/services/health/health-connect';
import { showToast } from '@/services/toast';
import { useSettingsStore } from '@/store/settings-store';
import { fontFamily, makeStyles, useTheme } from '@/theme';
import { todayKey } from '@/utils/date';
import { reportError, toErrorMessage } from '@/utils/errors';
import { formatCompact, formatInteger } from '@/utils/format';

const timeFormatter = new Intl.DateTimeFormat('en-IN', { hour: 'numeric', minute: '2-digit' });

const FLOW: { icon: LucideIcon; title: string; text: string }[] = [
  {
    icon: Smartphone,
    title: 'Your phone counts steps',
    text: 'Or your watch, all day in the background',
  },
  {
    icon: HeartPulse,
    title: 'A fitness app records them',
    text: 'Google Fit or your phone’s health app',
  },
  { icon: Zap, title: 'Health Connect stores them', text: 'Android’s built-in health data store' },
  {
    icon: Footprints,
    title: 'CalTrack AI reads the total',
    text: 'Read-only, never writes or shares',
  },
];

export default function StepTrackingScreen() {
  const styles = useStyles();
  const { scheme } = useTheme();
  const focused = useIsFocused();
  const profile = useProfile();
  const source = useSettingsStore((s) => s.stepsSource);
  const sync = useStepSyncStore();
  const today = useActivity(todayKey());
  const [availability, setAvailability] = useState<HealthConnectAvailability | null>(null);
  const [connecting, setConnecting] = useState(false);
  const connected = source === 'health-connect';
  const accent = scheme === 'dark' ? C.lime : C.wordmarkAccent;
  const steps = sync.todaySteps ?? today.data?.steps ?? 0;
  const goal = profile?.dailyStepsMin ?? 10000;

  useEffect(() => {
    getHealthConnectAvailability().then(setAvailability);
  }, []);

  const connect = async () => {
    setConnecting(true);
    try {
      const result = await connectHealthConnect();
      if (result.ok) {
        haptics.success();
        showToast(
          result.steps != null
            ? `Connected · ${formatInteger(result.steps)} steps today`
            : 'Connected',
        );
      } else if (result.reason === 'denied') {
        showAlert(
          'Permission not granted',
          'Allow CalTrack AI to read Steps in Health Connect to sync automatically. You can still enter steps by hand.',
          undefined,
          { tone: 'warning' },
        );
      } else {
        setAvailability(result.reason);
      }
    } catch (error) {
      reportError(error, 'Connect Health Connect');
      showAlert('Could not connect', toErrorMessage(error), undefined, { tone: 'warning' });
    } finally {
      setConnecting(false);
    }
  };

  const syncNow = async () => {
    const synced = await syncSteps({ days: 7 });
    if (synced != null) {
      haptics.success();
      showToast(`${formatInteger(synced)} steps today`);
    }
  };

  const status = !connected
    ? 'Manual entry'
    : sync.status === 'syncing'
      ? 'Syncing…'
      : sync.status === 'no-permission' || sync.status === 'error'
        ? 'Sync problem'
        : sync.lastSyncedAt
          ? `Synced ${timeFormatter.format(new Date(sync.lastSyncedAt))}`
          : 'Connected';
  const healthy = connected && sync.status !== 'no-permission' && sync.status !== 'error';

  return (
    <Screen bottomInset testID="step-tracking-screen">
      {focused ? <StatusBar style="light" /> : null}
      <HeroPanel glow={{ x: 0.85, y: 0 }}>
        <HeroNavBar
          title="Step tracking"
          subtitle={connected ? 'Automatic via Health Connect' : 'Steps are entered by hand'}
        />
        <View style={styles.heroRow}>
          <ProgressRing
            progress={progressOf(steps, goal)}
            size={120}
            strokeWidth={12}
            color={C.green}
            colorEnd={C.lime}
            trackColor="rgba(255, 255, 255, 0.10)"
            accessibilityLabel={`${formatInteger(steps)} of ${formatInteger(goal)} steps today`}
          >
            <Footprints size={30} color={C.lime} strokeWidth={2.2} />
          </ProgressRing>
          <View style={styles.heroInfo}>
            <Text style={styles.overline}>TODAY</Text>
            <AnimatedNumber value={steps} style={styles.steps} />
            <Text style={styles.goalText}>of {formatCompact(goal)} steps goal</Text>
            <View
              style={[
                styles.status,
                healthy ? styles.statusOk : connected ? styles.statusWarn : styles.statusMuted,
              ]}
            >
              <View
                style={[
                  styles.statusDot,
                  healthy ? styles.dotOk : connected ? styles.dotWarn : styles.dotMuted,
                ]}
              />
              <Text style={[styles.statusText, healthy && styles.statusTextDark]}>{status}</Text>
            </View>
          </View>
        </View>
      </HeroPanel>

      {connected ? (
        <View style={styles.section}>
          <SectionTitle title="Sync" meta="Every 5 min while open" />
          <Card style={styles.card}>
            {sync.message ? (
              <AppText variant="footnote" color="danger">
                {sync.message}
              </AppText>
            ) : null}
            <Button
              label="Sync now"
              icon={RefreshCw}
              onPress={syncNow}
              loading={sync.status === 'syncing'}
              fullWidth
              testID="steps-sync-now"
            />
            {sync.status === 'no-permission' ? (
              <Button
                label="Reconnect"
                variant="secondary"
                onPress={connect}
                loading={connecting}
                fullWidth
              />
            ) : null}
            <Button
              label="Open Health Connect"
              icon={ExternalLink}
              variant="secondary"
              onPress={openHealthConnect}
              fullWidth
            />
            <Button
              label="Stop automatic sync"
              variant="ghost"
              onPress={() =>
                showAlert(
                  'Stop automatic sync?',
                  'Steps already synced stay in your diary. You can enter steps by hand.',
                  [
                    { text: 'Cancel', style: 'cancel' },
                    { text: 'Stop', style: 'destructive', onPress: disconnectHealthConnect },
                  ],
                )
              }
              fullWidth
            />
          </Card>
        </View>
      ) : (
        <View style={styles.section}>
          <SectionTitle title="How it works" />
          <Card style={styles.card}>
            {FLOW.map(({ icon: Icon, title, text }, i) => (
              <View key={title} style={styles.flowRow}>
                <View style={styles.flowRail}>
                  <View style={[styles.flowIcon, i === FLOW.length - 1 && styles.flowIconLast]}>
                    <Icon
                      size={18}
                      color={i === FLOW.length - 1 ? C.ink : accent}
                      strokeWidth={2.3}
                    />
                  </View>
                  {i < FLOW.length - 1 ? <View style={styles.flowLine} /> : null}
                </View>
                <View style={styles.flowText}>
                  <AppText variant="callout" weight="semibold">
                    {title}
                  </AppText>
                  <AppText variant="footnote" color="textSecondary">
                    {text}
                  </AppText>
                </View>
              </View>
            ))}

            {availability === 'unavailable' || availability === 'update-required' ? (
              <>
                <AppText variant="subhead" color="textSecondary">
                  {availability === 'update-required'
                    ? 'Health Connect needs an update before CalTrack AI can read steps.'
                    : 'Health Connect is not on this phone yet. Android 14 and newer include it; on older versions, install it from the Play Store.'}
                </AppText>
                <Button
                  label={
                    availability === 'update-required'
                      ? 'Update Health Connect'
                      : 'Get Health Connect'
                  }
                  onPress={openHealthConnectInPlayStore}
                  fullWidth
                />
                <Button
                  label="Check again"
                  variant="ghost"
                  onPress={() => getHealthConnectAvailability().then(setAvailability)}
                  fullWidth
                />
              </>
            ) : (
              <Button
                label="Connect Health Connect"
                variant="brand"
                onPress={connect}
                loading={connecting || availability == null}
                fullWidth
                testID="steps-connect"
              />
            )}
          </Card>
        </View>
      )}

      <Card variant="muted" style={styles.tip}>
        <Lightbulb size={18} color={accent} />
        <AppText variant="footnote" color="textSecondary" style={styles.flex}>
          Steps stay at 0? Open Health Connect → App permissions and check that Google Fit or your
          phone&apos;s health app is allowed to write Steps.
        </AppText>
      </Card>
    </Screen>
  );
}

const useStyles = makeStyles((t) => ({
  flex: { flex: 1 },
  heroRow: { flexDirection: 'row', alignItems: 'center', gap: t.spacing.xl },
  heroInfo: { flex: 1, gap: 2 },
  overline: {
    fontFamily,
    fontSize: 11,
    fontWeight: '600',
    letterSpacing: 0.8,
    color: ON_DARK.secondary,
  },
  steps: {
    fontFamily: 'Sora',
    fontSize: 38,
    fontWeight: '800',
    letterSpacing: -1,
    color: ON_DARK.primary,
  },
  goalText: { fontFamily, fontSize: 13, color: ON_DARK.secondary },
  status: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'flex-start',
    gap: t.spacing.xs + 2,
    marginTop: t.spacing.sm,
    paddingHorizontal: t.spacing.md,
    paddingVertical: t.spacing.xs + 1,
    borderRadius: t.radius.pill,
  },
  statusOk: { backgroundColor: C.lime },
  statusWarn: { backgroundColor: 'rgba(255, 154, 26, 0.25)' },
  statusMuted: { backgroundColor: 'rgba(255, 255, 255, 0.10)' },
  statusDot: { width: 7, height: 7, borderRadius: 4 },
  dotOk: { backgroundColor: C.ink },
  dotWarn: { backgroundColor: '#FFB547' },
  dotMuted: { backgroundColor: ON_DARK.secondary },
  statusText: { fontFamily, fontSize: 12, fontWeight: '700', color: ON_DARK.primary },
  statusTextDark: { color: C.ink },
  section: { gap: t.spacing.md },
  card: { gap: t.spacing.md },
  flowRow: { flexDirection: 'row', gap: t.spacing.md },
  flowRail: { alignItems: 'center' },
  flowIcon: {
    width: 38,
    height: 38,
    borderRadius: 19,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: t.scheme === 'dark' ? 'rgba(198, 244, 50, 0.12)' : 'rgba(20, 184, 106, 0.12)',
  },
  flowIconLast: { backgroundColor: C.lime },
  flowLine: {
    width: 2,
    flex: 1,
    minHeight: 14,
    marginVertical: 2,
    backgroundColor: t.colors.border,
  },
  flowText: { flex: 1, gap: 2, paddingTop: t.spacing.xs, paddingBottom: t.spacing.sm },
  tip: { flexDirection: 'row', alignItems: 'center', gap: t.spacing.md },
}));
