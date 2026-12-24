import { Platform, ToastAndroid } from 'react-native';

/** Short, non-blocking confirmation message using the native Android toast. */
export function showToast(message: string) {
  if (Platform.OS === 'android') ToastAndroid.show(message, ToastAndroid.SHORT);
}
