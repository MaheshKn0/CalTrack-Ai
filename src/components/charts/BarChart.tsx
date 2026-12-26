import { useEffect, useId, useState } from 'react';
import { View } from 'react-native';
import Animated, {
    Easing,
    type SharedValue,
    useAnimatedProps,
    useSharedValue,
    withTiming,
} from 'react-native-reanimated';
import Svg, { Defs, Line, LinearGradient, Rect, Stop } from 'react-native-svg';

import { AppText } from '@/components/common';
import { makeStyles, useTheme } from '@/theme';

const AnimatedRect = Animated.createAnimatedComponent(Rect);

export interface BarDatum {
  key: string;
  label: string;
  value: number;
}

export interface BarChartProps {
  data: BarDatum[];
  target?: number;
  color: string;
  /** Second colour for a vertical gradient (bottom = color, top = colorEnd). */
  colorEnd?: string;
  height?: number;
  /** Shown for screen readers, e.g. "Calories per day". */
  accessibilityLabel: string;
  formatValue?: (value: number) => string;
  /** Colours for use on the dark hero. */
  targetColor?: string;
  labelColor?: string;
  emptyColor?: string;
  /** Bars above 105% of the target use this colour; pass null to disable. */
  overColor?: string | null;
}

/** SVG bar chart with a dashed target line. Bars grow in on the UI thread. */
export function BarChart({
  data,
  target,
  color,
  colorEnd,
  height = 160,
  accessibilityLabel,
  formatValue = String,
  targetColor,
  labelColor,
  emptyColor,
  overColor,
}: BarChartProps) {
  const styles = useStyles();
  const { colors } = useTheme();
  const gradientId = `bars${useId().replace(/[^a-zA-Z0-9]/g, '')}`;
  const [width, setWidth] = useState(0);
  const grow = useSharedValue(0);
  const signature = data.map((d) => Math.round(d.value)).join(',');

  useEffect(() => {
    grow.set(0);
    grow.set(withTiming(1, { duration: 700, easing: Easing.out(Easing.cubic) }));
  }, [signature, grow]);

  const max = Math.max(target ?? 0, ...data.map((d) => d.value), 1) * 1.12;
  const gap = data.length > 14 ? 3 : 8;
  const barWidth = data.length ? Math.max(2, (width - gap * (data.length - 1)) / data.length) : 0;
  const toY = (v: number) => height - (v / max) * height;
  const over = overColor === undefined ? colors.danger : overColor;

  return (
    <View
      accessible
      accessibilityLabel={`${accessibilityLabel}. ${data.map((d) => `${d.label || d.key}: ${formatValue(d.value)}`).join(', ')}`}
      onLayout={(e) => setWidth(e.nativeEvent.layout.width)}
    >
      {width > 0 ? (
        <Svg width={width} height={height}>
          {colorEnd ? (
            <Defs>
              <LinearGradient id={gradientId} x1="0" y1="1" x2="0" y2="0">
                <Stop offset="0" stopColor={color} />
                <Stop offset="1" stopColor={colorEnd} />
              </LinearGradient>
            </Defs>
          ) : null}
          {data.map((d, i) => {
            const isOver = over != null && target != null && d.value > target * 1.05;
            const empty = d.value <= 0;
            return (
              <Bar
                key={d.key}
                grow={grow}
                x={i * (barWidth + gap)}
                width={barWidth}
                fullHeight={empty ? 4 : Math.max(4, height - toY(d.value))}
                chartHeight={height}
                fill={
                  empty
                    ? (emptyColor ?? colors.surfaceMuted)
                    : isOver
                      ? over
                      : colorEnd
                        ? `url(#${gradientId})`
                        : color
                }
              />
            );
          })}
          {target != null ? (
            <Line
              x1={0}
              x2={width}
              y1={toY(target)}
              y2={toY(target)}
              stroke={targetColor ?? colors.textTertiary}
              strokeWidth={1.5}
              strokeDasharray="5 5"
            />
          ) : null}
        </Svg>
      ) : (
        <View style={{ height }} />
      )}
      {data.length <= 10 ? (
        <View style={styles.labels}>
          {data.map((d) => (
            <AppText
              key={d.key}
              variant="caption"
              color="textTertiary"
              align="center"
              style={[styles.label, labelColor ? { color: labelColor } : null]}
            >
              {d.label}
            </AppText>
          ))}
        </View>
      ) : null}
    </View>
  );
}

function Bar({
  grow,
  x,
  width,
  fullHeight,
  chartHeight,
  fill,
}: {
  grow: SharedValue<number>;
  x: number;
  width: number;
  fullHeight: number;
  chartHeight: number;
  fill: string;
}) {
  const animatedProps = useAnimatedProps(() => {
    const h = Math.max(2, fullHeight * grow.get());
    return { y: chartHeight - h, height: h };
  });
  return (
    <AnimatedRect
      x={x}
      width={width}
      rx={Math.min(6, width / 2)}
      fill={fill}
      animatedProps={animatedProps}
    />
  );
}

const useStyles = makeStyles((t) => ({
  labels: { flexDirection: 'row', marginTop: t.spacing.xs },
  label: { flex: 1 },
}));
