import { useState } from 'react';
import { View } from 'react-native';
import Svg, { Circle, Path } from 'react-native-svg';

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
}

/** Minimal SVG line chart with min/max labels. Points are evenly spaced. */
export function LineChart({ points, color, height = 140, accessibilityLabel, formatValue = String }: LineChartProps) {
  const styles = useStyles();
  const { colors } = useTheme();
  const [width, setWidth] = useState(0);
  const values = points.map((p) => p.value);
  const min = Math.min(...values);
  const max = Math.max(...values);
  const span = max - min || 1;
  const pad = 8;
  const x = (i: number) => (points.length <= 1 ? width / 2 : pad + (i / (points.length - 1)) * (width - pad * 2));
  const y = (v: number) => pad + (1 - (v - min) / span) * (height - pad * 2);
  const path = points.map((p, i) => `${i === 0 ? 'M' : 'L'}${x(i).toFixed(1)},${y(p.value).toFixed(1)}`).join(' ');

  return (
    <View
      accessible
      accessibilityLabel={`${accessibilityLabel}. From ${formatValue(values[0] ?? 0)} to ${formatValue(values[values.length - 1] ?? 0)}`}
      onLayout={(e) => setWidth(e.nativeEvent.layout.width)}
    >
      <View style={styles.axis}>
        <AppText variant="caption" color="textTertiary">
          {formatValue(max)}
        </AppText>
      </View>
      {width > 0 && points.length ? (
        <Svg width={width} height={height}>
          <Path d={path} stroke={color} strokeWidth={2.5} fill="none" strokeLinejoin="round" strokeLinecap="round" />
          {points.map((p, i) => (
            <Circle key={p.key} cx={x(i)} cy={y(p.value)} r={points.length > 20 ? 2 : 4} fill={colors.surface} stroke={color} strokeWidth={2} />
          ))}
        </Svg>
      ) : (
        <View style={{ height }} />
      )}
      <View style={styles.axis}>
        <AppText variant="caption" color="textTertiary">
          {formatValue(min)}
        </AppText>
      </View>
    </View>
  );
}

const useStyles = makeStyles(() => ({
  axis: { alignItems: 'flex-end' },
}));
