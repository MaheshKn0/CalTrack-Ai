import { type ReactNode, useEffect, useId } from 'react';
import { View } from 'react-native';
import Animated, {
    Easing,
    useAnimatedProps,
    useSharedValue,
    withDelay,
    withTiming,
} from 'react-native-reanimated';
import Svg, { Circle, Defs, LinearGradient, Stop } from 'react-native-svg';

import { useTheme } from '@/theme';

const AnimatedCircle = Animated.createAnimatedComponent(Circle);

export interface ProgressRingProps {
  /** 0..1; values above 1 render a full ring. */
  progress: number;
  size?: number;
  strokeWidth?: number;
  color: string;
  /** Optional second colour; the arc fades from `color` to `colorEnd`. */
  colorEnd?: string;
  /** Background track colour (defaults to the theme muted surface). */
  trackColor?: string;
  /** Delay before the sweep starts, in ms. */
  delay?: number;
  children?: ReactNode;
  accessibilityLabel?: string;
}

/**
 * Circular progress drawn with SVG. The sweep and the glowing knob at its tip
 * are animated on the UI thread, so the JS thread stays free.
 */
export function ProgressRing({
  progress,
  size = 140,
  strokeWidth = 12,
  color,
  colorEnd,
  trackColor,
  delay = 0,
  children,
  accessibilityLabel,
}: ProgressRingProps) {
  const { colors } = useTheme();
  const gradientId = `ring${useId().replace(/[^a-zA-Z0-9]/g, '')}`;
  const center = size / 2;
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  const value = useSharedValue(0);
  const target = Math.min(Math.max(progress, 0), 1);

  useEffect(() => {
    value.set(
      withDelay(delay, withTiming(target, { duration: 1100, easing: Easing.out(Easing.cubic) })),
    );
  }, [target, delay, value]);

  const arcProps = useAnimatedProps(() => ({
    strokeDashoffset: circumference * (1 - value.get()),
    // Hide the round cap before the sweep begins.
    strokeOpacity: value.get() > 0.005 ? 1 : 0,
  }));

  // The knob rides on the end of the arc (12 o'clock + progress × 360°).
  const knobProps = useAnimatedProps(() => {
    const angle = value.get() * 2 * Math.PI - Math.PI / 2;
    return {
      cx: center + radius * Math.cos(angle),
      cy: center + radius * Math.sin(angle),
      opacity: value.get() > 0.03 ? 1 : 0,
    };
  });

  return (
    <View
      style={{ width: size, height: size, alignItems: 'center', justifyContent: 'center' }}
      accessible
      accessibilityRole="progressbar"
      accessibilityLabel={accessibilityLabel}
      accessibilityValue={{ min: 0, max: 100, now: Math.round(target * 100) }}
    >
      <Svg width={size} height={size} style={{ position: 'absolute' }}>
        {colorEnd ? (
          <Defs>
            <LinearGradient id={gradientId} x1="0" y1="0" x2="1" y2="1">
              <Stop offset="0" stopColor={color} />
              <Stop offset="1" stopColor={colorEnd} />
            </LinearGradient>
          </Defs>
        ) : null}
        <Circle
          cx={center}
          cy={center}
          r={radius}
          stroke={trackColor ?? colors.surfaceMuted}
          strokeWidth={strokeWidth}
          fill="none"
        />
        <AnimatedCircle
          cx={center}
          cy={center}
          r={radius}
          stroke={colorEnd ? `url(#${gradientId})` : color}
          strokeWidth={strokeWidth}
          strokeLinecap="round"
          fill="none"
          strokeDasharray={`${circumference} ${circumference}`}
          animatedProps={arcProps}
          transform={`rotate(-90 ${center} ${center})`}
        />
        <AnimatedCircle
          r={strokeWidth * 0.26}
          fill="#FFFFFF"
          fillOpacity={0.9}
          animatedProps={knobProps}
        />
      </Svg>
      {children}
    </View>
  );
}
