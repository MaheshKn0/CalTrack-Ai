import { useState } from 'react';
import { Keyboard, Pressable, View, type LayoutChangeEvent } from 'react-native';
import Animated, { useAnimatedStyle, withSpring } from 'react-native-reanimated';

import { haptics } from '@/services/haptics';
import { makeStyles, motion } from '@/theme';

import { AppText } from './AppText';

export interface SegmentOption<T extends string> {
  value: T;
  label: string;
}

export interface SegmentedControlProps<T extends string> {
  options: readonly SegmentOption<T>[];
  value: T;
  onChange: (value: T) => void;
  accessibilityLabel: string;
  testID?: string;
}

const PADDING = 3;

export function SegmentedControl<T extends string>({
  options,
  value,
  onChange,
  accessibilityLabel,
  testID,
}: SegmentedControlProps<T>) {
  const styles = useStyles();
  const [width, setWidth] = useState(0);
  const segmentWidth = options.length ? (width - PADDING * 2) / options.length : 0;
  const selectedIndex = Math.max(
    0,
    options.findIndex((o) => o.value === value),
  );

  const thumbStyle = useAnimatedStyle(() => ({
    width: segmentWidth,
    transform: [{ translateX: withSpring(selectedIndex * segmentWidth, motion.spring) }],
  }));

  return (
    <View
      testID={testID}
      accessibilityRole="radiogroup"
      accessibilityLabel={accessibilityLabel}
      style={styles.container}
      onLayout={(e: LayoutChangeEvent) => setWidth(e.nativeEvent.layout.width)}
    >
      {width > 0 ? <Animated.View style={[styles.thumb, thumbStyle]} /> : null}
      {options.map((option) => {
        const selected = option.value === value;
        return (
          <Pressable
            key={option.value}
            testID={testID ? `${testID}-${option.value}` : undefined}
            accessibilityRole="radio"
            accessibilityLabel={option.label}
            accessibilityState={{ checked: selected }}
            style={styles.segment}
            onPress={() => {
              // Choosing an option ends text entry: close the keyboard and blur the field.
              Keyboard.dismiss();
              if (selected) return;
              haptics.selection();
              onChange(option.value);
            }}
          >
            <AppText
              variant="subhead"
              weight={selected ? 'semibold' : 'medium'}
              color={selected ? 'text' : 'textSecondary'}
            >
              {option.label}
            </AppText>
          </Pressable>
        );
      })}
    </View>
  );
}

const useStyles = makeStyles((t) => ({
  container: {
    flexDirection: 'row',
    padding: PADDING,
    borderRadius: t.radius.md,
    backgroundColor: t.colors.surfaceMuted,
  },
  thumb: {
    position: 'absolute',
    top: PADDING,
    bottom: PADDING,
    left: PADDING,
    borderRadius: t.radius.md - PADDING,
    backgroundColor: t.scheme === 'dark' ? t.colors.surfacePressed : t.colors.surface,
    boxShadow: t.scheme === 'dark' ? 'none' : '0px 1px 3px rgba(16, 24, 40, 0.12)',
  },
  segment: {
    flex: 1,
    minHeight: t.layout.controlHeightSmall + 4,
    alignItems: 'center',
    justifyContent: 'center',
  },
}));
