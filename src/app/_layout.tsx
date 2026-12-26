import { QueryClientProvider } from '@tanstack/react-query';
import { type ErrorBoundaryProps, Stack, ThemeProvider } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { StatusBar } from 'expo-status-bar';
import { useEffect, useState } from 'react';
import { StyleSheet, useColorScheme } from 'react-native';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { KeyboardProvider } from 'react-native-keyboard-controller';

import { AnimatedSplash } from '@/components/brand/AnimatedSplash';
import { ErrorFallback } from '@/components/common';
import { DialogHost } from '@/components/dialog';
import { getDb } from '@/database/db';
import { useStepSync } from '@/features/activity/step-sync';
import { useHasProfile } from '@/features/profile';
import { queryClient } from '@/services/query-client';
import { fontFamily, navigationThemes, themes } from '@/theme';
import { enableThemedRootBackground, initAppearance } from '@/theme/appearance';
import { reportError } from '@/utils/errors';

// Keep the (plain dark) native splash until the animated intro has drawn its first frame.
SplashScreen.preventAutoHideAsync().catch(() => undefined);
// Native splash and intro share the same dark colour, so no fade is needed.
SplashScreen.setOptions({ duration: 0, fade: false });

// Apply the saved light/dark preference before the first frame renders.
initAppearance();
// Open the database and run migrations once, before any screen queries it.
try {
  getDb();
} catch (error) {
  reportError(error, 'Database init');
}

export function ErrorBoundary({ error, retry }: ErrorBoundaryProps) {
  useEffect(() => reportError(error, 'Unhandled route error'), [error]);
  return <ErrorFallback error={error} onRetry={retry} />;
}

export default function RootLayout() {
  const scheme = useColorScheme() === 'dark' ? 'dark' : 'light';
  const { colors } = themes[scheme];
  const hasProfile = useHasProfile();
  // Decided once per launch so finishing onboarding doesn't replay the intro.
  const [firstLaunch] = useState(() => !hasProfile);
  const [showIntro, setShowIntro] = useState(true);
  // Health Connect sync starts after the intro, so launch work doesn't compete with it.
  useStepSync(!showIntro);

  const header = (title: string) => ({
    headerShown: true,
    title,
    headerShadowVisible: false,
    headerStyle: { backgroundColor: colors.background },
    headerTintColor: colors.text,
    headerTitleStyle: { fontFamily, fontWeight: '600' as const },
    animation: 'slide_from_right' as const,
  });

  return (
    <GestureHandlerRootView style={styles.root}>
      <QueryClientProvider client={queryClient}>
        <KeyboardProvider>
          <ThemeProvider value={navigationThemes[scheme]}>
            <StatusBar style="auto" />
            <Stack
              screenOptions={{
                headerShown: false,
                contentStyle: { backgroundColor: colors.background },
              }}
            >
              {/* First launch shows profile setup; afterwards the app opens on the tabs. */}
              <Stack.Protected guard={hasProfile}>
                <Stack.Screen name="(tabs)" options={{ animation: 'fade' }} />
                <Stack.Screen name="food/search" options={header('Add food')} />
                <Stack.Screen name="food/add" options={header('Add to diary')} />
                <Stack.Screen name="food/[id]" options={header('Edit entry')} />
                <Stack.Screen name="food/manual" options={header('Manual entry')} />
                <Stack.Screen name="scan/review" options={header('Review foods')} />
                <Stack.Screen name="scan/barcode" options={{ animation: 'fade' }} />
                <Stack.Screen name="weight" options={{ animation: 'slide_from_right' }} />
                <Stack.Screen name="targets" options={{ animation: 'slide_from_right' }} />
                <Stack.Screen name="settings/steps" options={{ animation: 'slide_from_right' }} />
                <Stack.Screen name="settings/goal" options={{ animation: 'slide_from_right' }} />
                <Stack.Screen name="my-foods/index" options={header('My Foods')} />
                <Stack.Screen name="my-foods/[id]" options={header('My Food')} />
              </Stack.Protected>
              <Stack.Protected guard={!hasProfile}>
                <Stack.Screen name="onboarding" options={{ animation: 'fade' }} />
              </Stack.Protected>
            </Stack>
            {/* Themed dialogs used instead of the system Alert. */}
            <DialogHost />
            {showIntro ? (
              <AnimatedSplash
                firstLaunch={firstLaunch}
                onFinish={() => {
                  enableThemedRootBackground();
                  setShowIntro(false);
                }}
              />
            ) : null}
          </ThemeProvider>
        </KeyboardProvider>
      </QueryClientProvider>
    </GestureHandlerRootView>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
});
