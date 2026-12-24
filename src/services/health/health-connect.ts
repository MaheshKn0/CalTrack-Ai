/**
 * Android Health Connect: the system store for steps recorded by the phone and
 * fitness apps (Google Fit, Samsung Health, the phone's own health app, etc.).
 * Unlike the raw pedometer sensor, it has full-day totals even when this app was closed.
 */
import { Linking, Platform } from 'react-native';
import {
    aggregateRecord,
    getGrantedPermissions,
    getSdkStatus,
    initialize,
    openHealthConnectSettings,
    requestPermission,
    SdkAvailabilityStatus,
} from 'react-native-health-connect';

import { addDays, fromDateKey } from '@/utils/date';

export type HealthConnectAvailability = 'available' | 'update-required' | 'unavailable';

const HEALTH_CONNECT_PACKAGE = 'com.google.android.apps.healthdata';
let initialized = false;

export async function getHealthConnectAvailability(): Promise<HealthConnectAvailability> {
  if (Platform.OS !== 'android') return 'unavailable';
  try {
    const status = await getSdkStatus();
    if (status === SdkAvailabilityStatus.SDK_AVAILABLE) return 'available';
    if (status === SdkAvailabilityStatus.SDK_UNAVAILABLE_PROVIDER_UPDATE_REQUIRED)
      return 'update-required';
    return 'unavailable';
  } catch {
    return 'unavailable';
  }
}

async function ensureInitialized() {
  if (!initialized) initialized = await initialize();
  if (!initialized) throw new Error('Health Connect could not be started on this phone.');
}

const isStepsRead = (p: { accessType: string; recordType?: string }) =>
  p.accessType === 'read' && p.recordType === 'Steps';

export async function hasStepsPermission(): Promise<boolean> {
  await ensureInitialized();
  return (await getGrantedPermissions()).some(isStepsRead);
}

/** Shows the Health Connect permission screen for reading steps. */
export async function requestStepsPermission(): Promise<boolean> {
  await ensureInitialized();
  const granted = await requestPermission([{ accessType: 'read', recordType: 'Steps' }]);
  return granted.some(isStepsRead);
}

/** Total steps for a local calendar day (midnight to midnight, or to now for today). */
export async function readStepsForDay(dateKey: string): Promise<number> {
  await ensureInitialized();
  const start = fromDateKey(dateKey);
  const now = new Date();
  if (start > now) return 0;
  const nextMidnight = fromDateKey(addDays(dateKey, 1));
  const end = nextMidnight < now ? nextMidnight : now;
  const result = await aggregateRecord({
    recordType: 'Steps',
    timeRangeFilter: {
      operator: 'between',
      startTime: start.toISOString(),
      endTime: end.toISOString(),
    },
  });
  return Math.max(0, Math.round(result.COUNT_TOTAL ?? 0));
}

export function openHealthConnect() {
  openHealthConnectSettings();
}

export function openHealthConnectInPlayStore() {
  Linking.openURL(`market://details?id=${HEALTH_CONNECT_PACKAGE}`).catch(() =>
    Linking.openURL(`https://play.google.com/store/apps/details?id=${HEALTH_CONNECT_PACKAGE}`),
  );
}
