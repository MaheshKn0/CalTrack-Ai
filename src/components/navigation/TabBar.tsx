import type { BottomTabBarProps, BottomTabNavigationOptions } from 'expo-router/js-tabs';
import { Pressable, StyleSheet, View } from 'react-native';
import Animated, { useAnimatedStyle, withTiming } from 'react-native-reanimated';

import { AppText, PressableScale } from '@/components/common';
import { haptics } from '@/services/haptics';
import { makeStyles, motion, useTheme } from '@/theme';

/** Route rendered as the raised, primary-colored action in the middle of the bar. */
const PROMINENT_ROUTE = 'scan';
/** How far the prominent button rises above the bar. */
const RAISE = 18;
const ICON_SIZE = 22;

/**
 * Custom bottom tab bar. The container includes the raised area so the whole
 * Scan button stays inside its parent's bounds and remains tappable on Android.
 */
export function TabBar({ state, descriptors, emitter, navigateToTab, insets }: BottomTabBarProps) {
  const styles = useStyles();

  return (
    <View style={[styles.container, { paddingBottom: insets.bottom }]}>
      <View style={[styles.background, { top: RAISE }]} />
      <View style={styles.row} accessibilityRole="tablist">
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
            <ProminentTabItem key={route.key} {...props} />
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
  const { colors } = useTheme();
  const color = focused ? colors.primary : colors.textTertiary;

  const pillStyle = useAnimatedStyle(() => ({
    opacity: withTiming(focused ? 1 : 0, { duration: motion.normal }),
    transform: [{ scaleX: withTiming(focused ? 1 : 0.6, { duration: motion.normal }) }],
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
      <View style={styles.iconWrap}>
        <Animated.View style={[styles.pill, pillStyle]} />
        {options.tabBarIcon?.({ focused, color, size: ICON_SIZE })}
      </View>
      <AppText
        variant="caption"
        weight={focused ? 'semibold' : 'medium'}
        style={{ color }}
        numberOfLines={1}
        maxFontSizeMultiplier={1.2}
      >
        {label}
      </AppText>
    </Pressable>
  );
}

function ProminentTabItem({ options, label, focused, onPress, onLongPress }: TabItemProps) {
  const styles = useStyles();
  const { colors } = useTheme();

  return (
    <View style={styles.prominentItem}>
      <PressableScale
        testID={options.tabBarButtonTestID}
        accessibilityRole="tab"
        accessibilityLabel={options.tabBarAccessibilityLabel ?? label}
        accessibilityState={{ selected: focused }}
        onPress={onPress}
        onLongPress={onLongPress}
        activeScale={0.92}
        style={styles.prominentButton}
      >
        {options.tabBarIcon?.({ focused, color: colors.onPrimary, size: 26 })}
      </PressableScale>
      <AppText
        variant="caption"
        weight="semibold"
        color={focused ? 'primary' : 'textSecondary'}
        numberOfLines={1}
        maxFontSizeMultiplier={1.2}
        importantForAccessibility="no"
      >
        {label}
      </AppText>
    </View>
  );
}

const useStyles = makeStyles((t) => ({
  container: { backgroundColor: 'transparent' },
  background: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: t.colors.surface,
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: t.colors.border,
  },
  row: { flexDirection: 'row', alignItems: 'flex-end' },
  item: {
    flex: 1,
    height: t.layout.tabBarHeight,
    marginTop: RAISE,
    alignItems: 'center',
    justifyContent: 'center',
    gap: t.spacing.xxs,
  },
  iconWrap: { width: 56, height: 30, alignItems: 'center', justifyContent: 'center' },
  pill: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    borderRadius: t.radius.pill,
    backgroundColor: t.colors.primarySoft,
  },
  prominentItem: {
    flex: 1,
    height: t.layout.tabBarHeight + RAISE,
    alignItems: 'center',
    justifyContent: 'flex-end',
    // Puts the label on the same baseline as the other tabs' labels.
    paddingBottom: t.spacing.sm,
  },
  prominentButton: {
    width: t.layout.scanButtonSize,
    height: t.layout.scanButtonSize,
    borderRadius: t.layout.scanButtonSize / 2,
    backgroundColor: t.colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
    boxShadow: t.shadows.floating,
    borderWidth: 4,
    borderColor: t.colors.background,
  },
}));
