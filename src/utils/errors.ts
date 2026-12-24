/**
 * Centralised error handling. Every caught error goes through `reportError`
 * so logging (and any future crash reporting) is configured in one place.
 */
export function toErrorMessage(error: unknown, fallback = 'Something went wrong.'): string {
  if (error instanceof Error && error.message) return error.message;
  if (typeof error === 'string' && error) return error;
  return fallback;
}

export function reportError(error: unknown, context?: string) {
  if (__DEV__) {
    console.error(`[CalTrackAI]${context ? ` ${context}:` : ''}`, error);
  }
}
