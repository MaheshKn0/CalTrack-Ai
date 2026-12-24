import { useState } from 'react';
import { View } from 'react-native';
import Svg, { Line, Rect } from 'react-native-svg';

import { AppText } from '@/components/common';
import { makeStyles, useTheme } from '@/theme';

export interface BarDatum {
  key: string;
  label: string;
  value: number;
}

export interface BarChartProps {
  data: BarDatum[];
  target?: number;
  color: string;
  height?: number;
  /** Shown for screen readers, e.g. "Calories per day". */
  accessibilityLabel: string;
  formatValue?: (value: number) => string;
}

/** Simple SVG bar chart with an optional dashed target line. */
export function BarChart({ data, target, color, height = 160, accessibilityLabel, formatValue = String }: BarChartProps) {
  const styles = useStyles();
  const { colors } = useTheme();
  const [width, setWidth] = useState(0);
  const max = Math.max(target ?? 0, ...data.map((d) => d.value), 1) * 1.1;
  const gap = data.length > 14 ? 3 : 8;
  const barWidth = data.length ? Math.max(2, (width - gap * (data.length - 1)) / data.length) : 0;
  const y = (v: number) => height - (v / max) * height;
  const showLabels = data.length <= 10;

  return (
    <View
      accessible
      accessibilityLabel={`${accessibilityLabel}. ${data.map((d) => `${d.label}: ${formatValue(d.value)}`).join(', ')}`}
      onLayout={(e) => setWidth(e.nativeEvent.layout.width)}
    >
      {width > 0 ? (
        <Svg width={width} height={height}>
          {data.map((d, i) => {
            const h = Math.max(d.value > 0 ? 3 : 0, height - y(d.value));
            const over = target != null && d.value > target * 1.05;
            return (
              <Rect
                key={d.key}
                x={i * (barWidth + gap)}
                y={height - h}
                width={barWidth}
                height={h}
                rx={Math.min(6, barWidth / 2)}
                fill={over ? colors.danger : color}
                opacity={d.value > 0 ? 1 : 0.3}
              />
            );
          })}
          {target != null ? (
            <Line x1={0} x2={width} y1={y(target)} y2={y(target)} stroke={colors.textTertiary} strokeWidth={1.5} strokeDasharray="5 5" />
          ) : null}
        </Svg>
      ) : (
        <View style={{ height }} />
      )}
      {showLabels ? (
        <View style={styles.labels}>
          {data.map((d) => (
            <AppText key={d.key} variant="caption" color="textTertiary" align="center" style={styles.label}>
              {d.label}
            </AppText>
          ))}
        </View>
      ) : null}
    </View>
  );
}

const useStyles = makeStyles((t) => ({
  labels: { flexDirection: 'row', marginTop: t.spacing.xs },
  label: { flex: 1 },
}));
