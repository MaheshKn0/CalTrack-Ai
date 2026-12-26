import { type ReactNode, useId, useState } from 'react';
import { type LayoutChangeEvent, type StyleProp, View, type ViewStyle } from 'react-native';
import Svg, { Defs, RadialGradient, Rect, Stop } from 'react-native-svg';

import { BRAND_COLORS as C } from '@/constants/brand-mark';
import { makeStyles } from '@/theme';

export interface BrandCardProps {
  children: ReactNode;
  style?: StyleProp<ViewStyle>;
}

/** Dark rounded card with the brand glow, sized from its real layout so the edges are covered. */
export function BrandCard({ children, style }: BrandCardProps) {
  const styles = useStyles();
  const id = `brandCard${useId().replace(/[^a-zA-Z0-9]/g, '')}`;
  const [size, setSize] = useState<{ width: number; height: number } | null>(null);

  const onLayout = (e: LayoutChangeEvent) => {
    const { width, height } = e.nativeEvent.layout;
    setSize((prev) =>
      prev && Math.abs(prev.width - width) < 1 && Math.abs(prev.height - height) < 1 ? prev : { width, height },
    );
  };

  return (
    <View style={[styles.card, style]} onLayout={onLayout}>
      {size ? (
        <Svg width={size.width} height={size.height} style={styles.background} pointerEvents="none">
          <Defs>
            <RadialGradient id={id} gradientUnits="userSpaceOnUse" cx={0} cy={0} r={Math.max(size.width, size.height) * 1.1}>
              <Stop offset="0" stopColor={C.tileHighlight} />
              <Stop offset="0.75" stopColor={C.ink} />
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
  card: { overflow: 'hidden', borderRadius: t.radius.xl, backgroundColor: C.ink },
  background: { position: 'absolute', top: 0, left: 0 },
}));
