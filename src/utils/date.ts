const longDateFormatter = new Intl.DateTimeFormat('en-IN', {
  weekday: 'long',
  day: 'numeric',
  month: 'long',
});
const shortDateFormatter = new Intl.DateTimeFormat('en-IN', { day: 'numeric', month: 'short' });
const weekdayFormatter = new Intl.DateTimeFormat('en-IN', { weekday: 'short' });

/** "Tuesday, 22 December" */
export function formatLongDate(date: Date): string {
  return longDateFormatter.format(date);
}

/** "22 Dec" */
export function formatShortDate(date: Date): string {
  return shortDateFormatter.format(date);
}

/** "Tue" */
export function formatWeekday(date: Date): string {
  return weekdayFormatter.format(date);
}

export function getGreeting(date: Date): string {
  const hour = date.getHours();
  if (hour < 5) return 'Good night';
  if (hour < 12) return 'Good morning';
  if (hour < 17) return 'Good afternoon';
  return 'Good evening';
}

const pad = (n: number) => String(n).padStart(2, '0');

/** Local calendar date as "YYYY-MM-DD" (never UTC, so IST evenings stay on the right day). */
export function toDateKey(date: Date): string {
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
}

export function fromDateKey(key: string): Date {
  const [y = 1970, m = 1, d = 1] = key.split('-').map(Number);
  return new Date(y, m - 1, d);
}

export function todayKey(): string {
  return toDateKey(new Date());
}

export function addDays(key: string, days: number): string {
  const date = fromDateKey(key);
  date.setDate(date.getDate() + days);
  return toDateKey(date);
}

export function isValidDateKey(value: unknown): value is string {
  return typeof value === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(value);
}

/** "Today", "Yesterday", "Tomorrow" or "Mon, 21 Dec". */
export function formatRelativeDay(key: string): string {
  const today = todayKey();
  if (key === today) return 'Today';
  if (key === addDays(today, -1)) return 'Yesterday';
  if (key === addDays(today, 1)) return 'Tomorrow';
  const date = fromDateKey(key);
  return `${formatWeekday(date)}, ${formatShortDate(date)}`;
}

/** Monday of the week containing `key`. */
export function startOfWeek(key: string): string {
  const day = fromDateKey(key).getDay(); // 0 = Sunday
  return addDays(key, -((day + 6) % 7));
}

/** Day of the month, e.g. "22". */
export function dayOfMonth(key: string): string {
  return String(fromDateKey(key).getDate());
}
