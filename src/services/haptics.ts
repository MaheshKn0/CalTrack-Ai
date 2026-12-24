import * as Haptics from 'expo-haptics';
import { Platform } from 'react-native';

import { useSettingsStore } from '@/store/settings-store';

const isEnabled = () => useSettingsStore.getState().hapticsEnabled;

// Android's performAndroidHapticsAsync uses system haptic constants: it feels
// native and does not need the VIBRATE permission.
function android(type: Haptics.AndroidHaptics) {
  return Haptics.performAndroidHapticsAsync(type);
}

function run(effect: () => Promise<void>) {
  if (!isEnabled()) return;
  // Haptics are best-effort; a failure must never break an interaction.
  effect().catch(() => undefined);
}

/** Centralised haptic feedback. Respects the user's haptics setting. */
export const haptics = {
  selection: () =>
    run(() =>
      Platform.OS === 'android'
        ? android(Haptics.AndroidHaptics.Segment_Tick)
        : Haptics.selectionAsync(),
    ),
  tap: () =>
    run(() =>
      Platform.OS === 'android'
        ? android(Haptics.AndroidHaptics.Virtual_Key)
        : Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light),
    ),
  success: () =>
    run(() =>
      Platform.OS === 'android'
        ? android(Haptics.AndroidHaptics.Confirm)
        : Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success),
    ),
  error: () =>
    run(() =>
      Platform.OS === 'android'
        ? android(Haptics.AndroidHaptics.Reject)
        : Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error),
    ),
};
