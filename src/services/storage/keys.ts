/** Every persisted key lives here so keys never collide or get mistyped. */
export const STORAGE_KEYS = {
  profile: 'profile-store',
  settings: 'settings-store',
  targets: 'targets-store',
  assistant: 'assistant-store',
} as const;
