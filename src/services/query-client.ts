import { QueryClient } from '@tanstack/react-query';

/**
 * Most queries read the on-device database, so they must run offline
 * (`networkMode: 'always'`). Network lookups surface their own errors.
 */
export const queryClient = new QueryClient({
  defaultOptions: {
    queries: { networkMode: 'always', staleTime: 30_000, retry: 0, refetchOnWindowFocus: false },
    mutations: { networkMode: 'always', retry: 0 },
  },
});

export const queryKeys = {
  diary: ['diary'] as const,
  diaryDay: (date: string) => ['diary', 'day', date] as const,
  diaryRange: (from: string, to: string) => ['diary', 'range', from, to] as const,
  diaryEntry: (id: number) => ['diary', 'entry', id] as const,
  recentFoods: ['diary', 'recent'] as const,
  customFoods: ['custom-foods'] as const,
  activity: ['activity'] as const,
  activityDay: (date: string) => ['activity', 'day', date] as const,
  activityRange: (from: string, to: string) => ['activity', 'range', from, to] as const,
  weights: ['weights'] as const,
  product: (barcode: string) => ['product', barcode] as const,
  productSearch: (q: string) => ['product-search', q] as const,
};
