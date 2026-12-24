import { useEffect } from 'react';
import { AppState } from 'react-native';
import { create } from 'zustand';

import { setSteps } from '@/database/activity-repository';
import {
  getHealthConnectAvailability,
  type HealthConnectAvailability,
  hasStepsPermission,
  readStepsForDay,
  requestStepsPermission,
} from '@/services/health/health-connect';
import { queryClient, queryKeys } from '@/services/query-client';
import { useSettingsStore } from '@/store/settings-store';
import { addDays, todayKey } from '@/utils/date';
import { reportError, toErrorMessage } from '@/utils/errors';

interface StepSyncState {
  status: 'idle' | 'syncing' | 'ok' | 'no-permission' | 'error';
  lastSyncedAt?: string;
  todaySteps?: number;
  message?: string;
}

/** Live sync status for the UI (not persisted). */
export const useStepSyncStore = create<StepSyncState>()(() => ({ status: 'idle' }));

let inFlight: Promise<number | null> | null = null;

/**
 * Copies daily step totals from Health Connect into the local database.
 * Today is always overwritten; earlier days only when Health Connect has data,
 * so older manual entries are kept.
 */
export function syncSteps({ days = 1 }: { days?: number } = {}): Promise<number | null> {
  if (useSettingsStore.getState().stepsSource !== 'health-connect') return Promise.resolve(null);
  if (inFlight) return inFlight;

  inFlight = (async () => {
    useStepSyncStore.setState({ status: 'syncing', message: undefined });
    try {
      if (!(await hasStepsPermission())) {
        useStepSyncStore.setState({
          status: 'no-permission',
          message: 'CalTrackAI no longer has permission to read steps. Reconnect in Step tracking.',
        });
        return null;
      }
      const today = todayKey();
      let todaySteps = 0;
      for (let i = 0; i < days; i++) {
        const date = addDays(today, -i);
        const steps = await readStepsForDay(date);
        if (i === 0) todaySteps = steps;
        if (i === 0 || steps > 0) await setSteps(date, steps);
      }
      await queryClient.invalidateQueries({ queryKey: queryKeys.activity });
      useStepSyncStore.setState({ status: 'ok', lastSyncedAt: new Date().toISOString(), todaySteps });
      return todaySteps;
    } catch (error) {
      reportError(error, 'Step sync');
      useStepSyncStore.setState({ status: 'error', message: toErrorMessage(error) });
      return null;
    } finally {
      inFlight = null;
    }
  })();
  return inFlight;
}

export type ConnectResult = { ok: true; steps: number | null } | { ok: false; reason: HealthConnectAvailability | 'denied' };

/** Asks for permission, switches the step source and pulls the last 7 days. */
export async function connectHealthConnect(): Promise<ConnectResult> {
  const availability = await getHealthConnectAvailability();
  if (availability !== 'available') return { ok: false, reason: availability };
  const granted = await requestStepsPermission();
  if (!granted) return { ok: false, reason: 'denied' };
  useSettingsStore.getState().setStepsSource('health-connect');
  return { ok: true, steps: await syncSteps({ days: 7 }) };
}

export function disconnectHealthConnect() {
  useSettingsStore.getState().setStepsSource('manual');
  useStepSyncStore.setState({ status: 'idle', todaySteps: undefined, lastSyncedAt: undefined, message: undefined });
}

const FOREGROUND_INTERVAL_MS = 5 * 60_000;

/**
 * Keeps steps fresh while the app is in use: on launch (last 7 days), whenever the
 * app returns to the foreground, and every 5 minutes while it stays open.
 */
export function useStepSync(enabled = true) {
  const source = useSettingsStore((s) => s.stepsSource);
  useEffect(() => {
    if (!enabled || source !== 'health-connect') return;
    syncSteps({ days: 7 });
    const subscription = AppState.addEventListener('change', (state) => {
      if (state === 'active') syncSteps({ days: 2 });
    });
    const timer = setInterval(() => {
      if (AppState.currentState === 'active') syncSteps({ days: 1 });
    }, FOREGROUND_INTERVAL_MS);
    return () => {
      subscription.remove();
      clearInterval(timer);
    };
  }, [enabled, source]);
}
