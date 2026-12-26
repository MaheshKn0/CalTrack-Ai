import type { LucideIcon } from 'lucide-react-native';
import { create } from 'zustand';

export type DialogTone = 'default' | 'success' | 'warning' | 'danger' | 'brand';

export interface DialogAction {
  label: string;
  /** `cancel` closes without doing anything else; `destructive` is shown in red. */
  style?: 'default' | 'cancel' | 'destructive';
  onPress?: () => void;
}

export interface DialogOptions {
  title: string;
  message?: string;
  icon?: LucideIcon;
  tone?: DialogTone;
  /** Defaults to a single "OK" button. */
  actions?: DialogAction[];
  /** Tapping outside or pressing back closes the dialog (as Cancel). Default true. */
  dismissible?: boolean;
}

interface QueuedDialog extends DialogOptions {
  id: number;
}

interface DialogState {
  queue: QueuedDialog[];
  show: (options: DialogOptions) => void;
  close: () => void;
}

let nextId = 1;

export const useDialogStore = create<DialogState>()((set) => ({
  queue: [],
  show: (options) => set((s) => ({ queue: [...s.queue, { ...options, id: nextId++ }] })),
  close: () => set((s) => ({ queue: s.queue.slice(1) })),
}));

/** Themed replacement for `Alert.alert`. Dialogs queue if one is already open. */
export function showDialog(options: DialogOptions) {
  useDialogStore.getState().show(options);
}

export interface AlertButton {
  text: string;
  style?: 'default' | 'cancel' | 'destructive';
  onPress?: () => void;
}

/** Same arguments as `Alert.alert`, shown in the app's themed dialog. */
export function showAlert(
  title: string,
  message?: string,
  buttons?: AlertButton[],
  options?: Pick<DialogOptions, 'tone' | 'icon' | 'dismissible'>,
) {
  showDialog({
    title,
    message,
    actions: buttons?.map((b) => ({ label: b.text, style: b.style, onPress: b.onPress })),
    ...options,
  });
}
