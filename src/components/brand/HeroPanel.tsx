import type { ReactNode } from 'react';
import { useId, useState } from 'react';
import { View, type LayoutChangeEvent, type StyleProp, type ViewStyle } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Svg, { Defs, RadialGradient, Rect, Stop } from 'react-native-svg';

import { BRAND_COLORS as C } from '@/constants/brand-mark';
import { makeStyles, useTheme } from '@/theme';

/** Text colours tuned for the dark hero background. */
export const ON_DARK = { primary: '#FFFFFF', secondary: '#9FB3A9', tertiary: '#6E8379' } as const;

export interface HeroPanelProps {
  children: ReactNode;
  /** Where the soft green glow is centred (0..1 of the panel width/height). */
  glow?: { x: number; y: number };
  style?: StyleProp<ViewStyle>;
  testID?: string;
}

/**
 * Dark brand panel at the top of a tab screen. It cancels the Screen padding so
 * it reaches the screen edges and runs under the status bar.
 */
export function HeroPanel({ children, glow = { x: 0.2, y: 0 }, style, testID }: HeroPanelProps) {
  const styles = useStyles();
  const theme = useTheme();
  const insets = useSafeAreaInsets();
  const id = `hero${useId().replace(/[^a-zA-Z0-9]/g, '')}`;
  // The gradient is sized from the panel's real pixel size. SVG percentages
  // resolve against the padded content box and would leave the edges uncovered.
  const [size, setSize] = useState<{ width: number; height: number } | null>(null);

  const onLayout = (e: LayoutChangeEvent) => {
    const { width, height } = e.nativeEvent.layout;
    setSize((prev) =>
      prev && Math.abs(prev.width - width) < 1 && Math.abs(prev.height - height) < 1
        ? prev
        : { width, height },
    );
  };

  return (
    <View
      testID={testID}
      onLayout={onLayout}
      style={[
        styles.panel,
        {
          marginTop: -(insets.top + theme.spacing.lg),
          marginHorizontal: -theme.layout.screenPaddingX,
          paddingTop: insets.top + theme.spacing.md,
        },
        style,
      ]}
    >
      {size ? (
        <Svg width={size.width} height={size.height} style={styles.background} pointerEvents="none">
          <Defs>
            <RadialGradient
              id={id}
              gradientUnits="userSpaceOnUse"
              cx={glow.x * size.width}
              cy={glow.y * size.height}
              r={Math.max(size.width, size.height) * 0.9}
            >
              <Stop offset="0" stopColor={C.tileHighlight} />
              <Stop offset="0.7" stopColor={C.ink} />
            </RadialGradient>
          </Defs>
          <Rect x={0} y={0} width={size.width} height={size.height} fill={`url(#${id})`} />
        </Svg>
      ) : null}
      {children}
    </View>
  );
}

const useStyles = makeStyles((t) => ({
  panel: {
    overflow: 'hidden',
    backgroundColor: C.ink,
    paddingHorizontal: t.layout.screenPaddingX,
    paddingBottom: t.spacing.xxl,
    borderBottomLeftRadius: 32,
    borderBottomRightRadius: 32,
    gap: t.spacing.xl,
  },
  background: { position: 'absolute', top: 0, left: 0 },
}));
