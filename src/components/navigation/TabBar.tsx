import type { BottomTabBarProps, BottomTabNavigationOptions } from 'expo-router/js-tabs';
import { useEffect } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import Animated, { useAnimatedStyle, useSharedValue, withSpring } from 'react-native-reanimated';

import { PressableScale } from '@/components/common';
import { BRAND_COLORS as C } from '@/constants/brand-mark';
import { haptics } from '@/services/haptics';
import { fontFamily, makeStyles } from '@/theme';

/** Route rendered as the glowing action button in the middle of the dock. */
const PROMINENT_ROUTE = 'scan';
const DOCK_HEIGHT = 66;
const SCAN_SIZE = 54;
const ICON_SIZE = 22;
const INACTIVE = '#7D9188';
const SPRING = { damping: 16, stiffness: 220, mass: 0.6 };

/**
 * Floating dark dock. The active tab gets a lime highlight and its label
 * slides in; all motion runs on the UI thread.
 */
export function TabBar({ state, descriptors, emitter, navigateToTab, insets }: BottomTabBarProps) {
  const styles = useStyles();

  return (
    <View style={[styles.wrap, { paddingBottom: Math.max(insets.bottom, 8) + 6 }]}>
      <View style={styles.dock} accessibilityRole="tablist">
        {state.routes.map((route, index) => {
          const descriptor = descriptors[route.key];
          if (!descriptor) return null;
          const { options } = descriptor;
          const focused = index === state.index;

          const onPress = () => {
            const event = emitter.emit({
              type: 'tabPress',
              target: route.key,
              canPreventDefault: true,
            });
            if (!focused && !event.defaultPrevented) {
              haptics.selection();
              navigateToTab(route.key);
            }
          };
          const onLongPress = () => emitter.emit({ type: 'tabLongPress', target: route.key });

          const props: TabItemProps = {
            options,
            label: options.title ?? route.name,
            focused,
            onPress,
            onLongPress,
          };
          return route.name === PROMINENT_ROUTE ? (
            <ScanButton key={route.key} {...props} />
          ) : (
            <TabItem key={route.key} {...props} />
          );
        })}
      </View>
    </View>
  );
}

interface TabItemProps {
  options: BottomTabNavigationOptions;
  label: string;
  focused: boolean;
  onPress: () => void;
  onLongPress: () => void;
}

function TabItem({ options, label, focused, onPress, onLongPress }: TabItemProps) {
  const styles = useStyles();
  const progress = useSharedValue(focused ? 1 : 0);

  useEffect(() => {
    progress.set(withSpring(focused ? 1 : 0, SPRING));
  }, [focused, progress]);

  const pillStyle = useAnimatedStyle(() => ({
    opacity: progress.get(),
    transform: [{ scaleX: 0.55 + 0.45 * progress.get() }, { scaleY: 0.8 + 0.2 * progress.get() }],
  }));
  const iconStyle = useAnimatedStyle(() => ({ transform: [{ translateY: -8 * progress.get() }] }));
  const labelStyle = useAnimatedStyle(() => ({
    opacity: progress.get(),
    transform: [{ translateY: 6 * (1 - progress.get()) }, { scale: 0.9 + 0.1 * progress.get() }],
  }));

  return (
    <Pressable
      testID={options.tabBarButtonTestID}
      accessibilityRole="tab"
      accessibilityLabel={options.tabBarAccessibilityLabel ?? label}
      accessibilityState={{ selected: focused }}
      onPress={onPress}
      onLongPress={onLongPress}
      style={styles.item}
    >
      <Animated.View style={[styles.pill, pillStyle]} />
      <Animated.View style={iconStyle}>
        {options.tabBarIcon?.({ focused, color: focused ? C.lime : INACTIVE, size: ICON_SIZE })}
      </Animated.View>
      <Animated.Text
        style={[styles.label, labelStyle]}
        numberOfLines={1}
        maxFontSizeMultiplier={1.15}
      >
        {label}
      </Animated.Text>
    </Pressable>
  );
}

function ScanButton({ options, label, focused, onPress, onLongPress }: TabItemProps) {
  const styles = useStyles();
  return (
    <View style={styles.scanSlot}>
      <PressableScale
        testID={options.tabBarButtonTestID}
        accessibilityRole="tab"
        accessibilityLabel={options.tabBarAccessibilityLabel ?? label}
        accessibilityState={{ selected: focused }}
        onPress={onPress}
        onLongPress={onLongPress}
        activeScale={0.9}
        style={[styles.scan, focused && styles.scanFocused]}
      >
        {options.tabBarIcon?.({ focused, color: C.ink, size: 26 })}
      </PressableScale>
    </View>
  );
}

const useStyles = makeStyles((t) => {
  const dark = t.scheme === 'dark';
  return {
    wrap: {
      backgroundColor: t.colors.background,
      paddingTop: t.spacing.sm,
      paddingHorizontal: t.spacing.lg,
    },
    dock: {
      flexDirection: 'row',
      alignItems: 'center',
      height: DOCK_HEIGHT,
      paddingHorizontal: t.spacing.xs,
      borderRadius: DOCK_HEIGHT / 2,
      backgroundColor: dark ? '#13231C' : C.ink,
      borderWidth: dark ? StyleSheet.hairlineWidth : 0,
      borderColor: 'rgba(255, 255, 255, 0.10)',
      boxShadow: dark ? 'none' : '0px 12px 28px rgba(7, 20, 15, 0.28)',
    },
    item: { flex: 1, height: DOCK_HEIGHT, alignItems: 'center', justifyContent: 'center' },
    pill: {
      position: 'absolute',
      top: 9,
      bottom: 9,
      left: 4,
      right: 4,
      borderRadius: 18,
      backgroundColor: 'rgba(198, 244, 50, 0.14)',
    },
    label: {
      position: 'absolute',
      bottom: 13,
      fontFamily,
      fontSize: 11,
      fontWeight: '600',
      letterSpacing: 0.2,
      color: C.lime,
    },
    scanSlot: { flex: 1, alignItems: 'center', justifyContent: 'center' },
    scan: {
      width: SCAN_SIZE,
      height: SCAN_SIZE,
      borderRadius: SCAN_SIZE / 2,
      backgroundColor: C.lime,
      alignItems: 'center',
      justifyContent: 'center',
      boxShadow: '0px 0px 18px rgba(198, 244, 50, 0.45)',
    },
    scanFocused: { borderWidth: 3, borderColor: 'rgba(255, 255, 255, 0.85)' },
  };
});
