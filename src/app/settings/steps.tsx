import Footprints from 'lucide-react-native/icons/footprints';
import RefreshCw from 'lucide-react-native/icons/refresh-cw';
import { useEffect, useState } from 'react';
import { Alert, View } from 'react-native';

import { AppText, Badge, Button, Card, IconBadge, Screen } from '@/components/common';
import {
  connectHealthConnect,
  disconnectHealthConnect,
  syncSteps,
  useStepSyncStore,
} from '@/features/activity/step-sync';
import { haptics } from '@/services/haptics';
import {
  getHealthConnectAvailability,
  type HealthConnectAvailability,
  openHealthConnect,
  openHealthConnectInPlayStore,
} from '@/services/health/health-connect';
import { showToast } from '@/services/toast';
import { useSettingsStore } from '@/store/settings-store';
import { makeStyles } from '@/theme';
import { reportError, toErrorMessage } from '@/utils/errors';
import { formatInteger } from '@/utils/format';

const timeFormatter = new Intl.DateTimeFormat('en-IN', { hour: 'numeric', minute: '2-digit' });

export default function StepTrackingScreen() {
  const styles = useStyles();
  const source = useSettingsStore((s) => s.stepsSource);
  const sync = useStepSyncStore();
  const [availability, setAvailability] = useState<HealthConnectAvailability | null>(null);
  const [connecting, setConnecting] = useState(false);
  const connected = source === 'health-connect';

  useEffect(() => {
    getHealthConnectAvailability().then(setAvailability);
  }, []);

  const connect = async () => {
    setConnecting(true);
    try {
      const result = await connectHealthConnect();
      if (result.ok) {
        haptics.success();
        showToast(result.steps != null ? `Connected · ${formatInteger(result.steps)} steps today` : 'Connected');
      } else if (result.reason === 'denied') {
        Alert.alert(
          'Permission not granted',
          'Allow CalTrackAI to read Steps in Health Connect to sync automatically. You can still enter steps by hand.',
        );
      } else {
        setAvailability(result.reason);
      }
    } catch (error) {
      reportError(error, 'Connect Health Connect');
      Alert.alert('Could not connect', toErrorMessage(error));
    } finally {
      setConnecting(false);
    }
  };

  const syncNow = async () => {
    const steps = await syncSteps({ days: 7 });
    if (steps != null) {
      haptics.success();
      showToast(`${formatInteger(steps)} steps today`);
    }
  };

  return (
    <Screen topInset={false} bottomInset testID="step-tracking-screen">
      <Card style={styles.card}>
        <View style={styles.header}>
          <IconBadge icon={Footprints} tone="steps" size={44} />
          <View style={styles.headerText}>
            <AppText variant="title3">Automatic steps</AppText>
            <Badge label={connected ? 'Health Connect' : 'Manual entry'} tone={connected ? 'primary' : 'neutral'} />
          </View>
        </View>
        <AppText variant="subhead" color="textSecondary">
          Health Connect is Android&apos;s built-in health data store. It collects steps from your phone and
          apps such as Google Fit, Samsung Health or your phone&apos;s own health app, even while CalTrackAI is
          closed. CalTrackAI only reads your step count.
        </AppText>
      </Card>

      {connected ? (
        <Card style={styles.card}>
          <View style={styles.row}>
            <AppText variant="subhead" color="textSecondary">
              Today
            </AppText>
            <AppText variant="title3" tabular>
              {sync.todaySteps != null ? `${formatInteger(sync.todaySteps)} steps` : '—'}
            </AppText>
          </View>
          <View style={styles.row}>
            <AppText variant="subhead" color="textSecondary">
              Last synced
            </AppText>
            <AppText variant="subhead">
              {sync.status === 'syncing'
                ? 'Syncing…'
                : sync.lastSyncedAt
                  ? timeFormatter.format(new Date(sync.lastSyncedAt))
                  : 'Not yet'}
            </AppText>
          </View>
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
            <Button label="Reconnect" variant="secondary" onPress={connect} loading={connecting} fullWidth />
          ) : null}
          <Button label="Open Health Connect" variant="secondary" onPress={openHealthConnect} fullWidth />
          <Button
            label="Stop automatic sync"
            variant="ghost"
            onPress={() =>
              Alert.alert('Stop automatic sync?', 'Steps already synced stay in your diary. You can enter steps by hand.', [
                { text: 'Cancel', style: 'cancel' },
                { text: 'Stop', style: 'destructive', onPress: disconnectHealthConnect },
              ])
            }
            fullWidth
          />
        </Card>
      ) : (
        <Card style={styles.card}>
          {availability === 'unavailable' || availability === 'update-required' ? (
            <>
              <AppText variant="subhead" color="textSecondary">
                {availability === 'update-required'
                  ? 'Health Connect needs an update before CalTrackAI can read steps.'
                  : 'Health Connect is not available yet. On Android 13 and older, install it from the Play Store. Android 14 and newer include it.'}
              </AppText>
              <Button
                label={availability === 'update-required' ? 'Update Health Connect' : 'Get Health Connect'}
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
              onPress={connect}
              loading={connecting || availability == null}
              fullWidth
              testID="steps-connect"
            />
          )}
        </Card>
      )}

      <AppText variant="footnote" color="textTertiary">
        Steps stay at 0? Open Health Connect → App permissions and check that a step-tracking app (for example
        Google Fit or your phone&apos;s health app) is allowed to write Steps. Sync runs when you open the app,
        when you return to it, and every 5 minutes while it is open.
      </AppText>
    </Screen>
  );
}

const useStyles = makeStyles((t) => ({
  card: { gap: t.spacing.md },
  header: { flexDirection: 'row', alignItems: 'center', gap: t.spacing.md },
  headerText: { flex: 1, gap: t.spacing.xs },
  row: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
}));
