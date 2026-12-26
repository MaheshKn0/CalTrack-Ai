import { useId, useState } from 'react';
import { View } from 'react-native';
import Svg, { Circle, Defs, LinearGradient, Path, Stop } from 'react-native-svg';

import { AppText } from '@/components/common';
import { makeStyles, useTheme } from '@/theme';

export interface LinePoint {
  key: string;
  value: number;
}

export interface LineChartProps {
  points: LinePoint[];
  color: string;
  height?: number;
  accessibilityLabel: string;
  formatValue?: (value: number) => string;
  /** Colours for use on the dark hero. */
  labelColor?: string;
  dotFill?: string;
}

/** SVG line chart with a soft area fill and min/max labels. Points are evenly spaced. */
export function LineChart({
  points,
  color,
  height = 140,
  accessibilityLabel,
  formatValue = String,
  labelColor,
  dotFill,
}: LineChartProps) {
  const styles = useStyles();
  const { colors } = useTheme();
  const fillId = `area${useId().replace(/[^a-zA-Z0-9]/g, '')}`;
  const [width, setWidth] = useState(0);
  const values = points.map((p) => p.value);
  const min = Math.min(...values);
  const max = Math.max(...values);
  const span = max - min || 1;
  const pad = 8;
  const x = (i: number) =>
    points.length <= 1 ? width / 2 : pad + (i / (points.length - 1)) * (width - pad * 2);
  const y = (v: number) => pad + (1 - (v - min) / span) * (height - pad * 2);
  const line = points
    .map((p, i) => `${i === 0 ? 'M' : 'L'}${x(i).toFixed(1)},${y(p.value).toFixed(1)}`)
    .join(' ');
  const area =
    points.length > 1
      ? `${line} L${x(points.length - 1).toFixed(1)},${height} L${x(0).toFixed(1)},${height} Z`
      : '';
  const labelStyle = labelColor ? { color: labelColor } : null;

  return (
    <View
      accessible
      accessibilityLabel={`${accessibilityLabel}. From ${formatValue(values[0] ?? 0)} to ${formatValue(values[values.length - 1] ?? 0)}`}
      onLayout={(e) => setWidth(e.nativeEvent.layout.width)}
    >
      <View style={styles.axis}>
        <AppText variant="caption" color="textTertiary" style={labelStyle}>
          {formatValue(max)}
        </AppText>
      </View>
      {width > 0 && points.length ? (
        <Svg width={width} height={height}>
          <Defs>
            <LinearGradient id={fillId} x1="0" y1="0" x2="0" y2="1">
              <Stop offset="0" stopColor={color} stopOpacity={0.28} />
              <Stop offset="1" stopColor={color} stopOpacity={0} />
            </LinearGradient>
          </Defs>
          {area ? <Path d={area} fill={`url(#${fillId})`} /> : null}
          <Path
            d={line}
            stroke={color}
            strokeWidth={2.5}
            fill="none"
            strokeLinejoin="round"
            strokeLinecap="round"
          />
          {points.map((p, i) => (
            <Circle
              key={p.key}
              cx={x(i)}
              cy={y(p.value)}
              r={points.length > 20 ? 2 : 4}
              fill={dotFill ?? colors.surface}
              stroke={color}
              strokeWidth={2}
            />
          ))}
        </Svg>
      ) : (
        <View style={{ height }} />
      )}
      <View style={styles.axis}>
        <AppText variant="caption" color="textTertiary" style={labelStyle}>
          {formatValue(min)}
        </AppText>
      </View>
    </View>
  );
}

const useStyles = makeStyles(() => ({
  axis: { alignItems: 'flex-end' },
}));
