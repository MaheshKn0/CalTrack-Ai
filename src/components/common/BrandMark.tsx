import { useId } from 'react';
import { View } from 'react-native';
import Svg, {
    Circle,
    Defs,
    G,
    LinearGradient,
    Path,
    RadialGradient,
    Rect,
    Stop,
} from 'react-native-svg';

import { BRAND_COLORS as C, MARK, TILE } from '@/constants/brand-mark';
import { makeStyles, useTheme } from '@/theme';

import { AppText } from './AppText';

const { translate, scale, origin } = MARK.flameTransform;
const FLAME_TRANSFORM = `translate(${translate.join(' ')}) scale(${scale}) translate(${origin.join(' ')})`;

export interface BrandMarkProps {
  size?: number;
  /** `tile` draws the dark rounded app-icon background behind the mark. */
  variant?: 'mark' | 'tile';
}

/** CalTrack AI logo: an open progress ring with a flame inside. */
export function BrandMark({ size = 56, variant = 'mark' }: BrandMarkProps) {
  // Gradient ids must be unique per instance; useId's colons are not valid in url(#…).
  const id = useId().replace(/[^a-zA-Z0-9]/g, '');
  const markSize = variant === 'tile' ? size * TILE.markScale : size;
  const offset = (size - markSize) / 2;
  const unit = markSize / MARK.viewBox;

  return (
    <Svg width={size} height={size} accessibilityRole="image" accessibilityLabel="CalTrack AI logo">
      <Defs>
        <LinearGradient id={`${id}ring`} x1="0" y1="1" x2="1" y2="0">
          <Stop offset="0" stopColor={C.green} />
          <Stop offset="1" stopColor={C.lime} />
        </LinearGradient>
        <RadialGradient id={`${id}glow`}>
          <Stop offset="0" stopColor={C.glow} stopOpacity={0.35} />
          <Stop offset="1" stopColor="#FF5A1F" stopOpacity={0} />
        </RadialGradient>
        <LinearGradient id={`${id}flame`} x1="0" y1="0" x2="0" y2="1">
          <Stop offset="0" stopColor={C.flameRed} />
          <Stop offset="0.55" stopColor={C.flameOrange} />
          <Stop offset="1" stopColor={C.flameAmber} />
        </LinearGradient>
        <RadialGradient id={`${id}core`} cx="0.5" cy="0.75" r="0.6">
          <Stop offset="0" stopColor="#FFFFFF" />
          <Stop offset="0.45" stopColor="#FFF08A" />
          <Stop offset="1" stopColor="#FFC21F" />
        </RadialGradient>
        {variant === 'tile' ? (
          <RadialGradient
            id={`${id}tile`}
            gradientUnits="userSpaceOnUse"
            cx={size * 0.3}
            cy={size * 0.2}
            r={size * Math.hypot(0.7, 0.8)}
          >
            <Stop offset="0" stopColor={C.tileHighlight} />
            <Stop offset="0.75" stopColor={C.ink} />
          </RadialGradient>
        ) : null}
      </Defs>

      {variant === 'tile' ? (
        <Rect width={size} height={size} rx={size * TILE.cornerRadius} fill={`url(#${id}tile)`} />
      ) : null}

      <G transform={`translate(${offset} ${offset}) scale(${unit})`}>
        <Path
          d={MARK.ring}
          fill="none"
          stroke={`url(#${id}ring)`}
          strokeWidth={MARK.ringWidth}
          strokeLinecap="round"
        />
        <Circle cx={MARK.glow.cx} cy={MARK.glow.cy} r={MARK.glow.r} fill={`url(#${id}glow)`} />
        <G transform={FLAME_TRANSFORM}>
          <Path d={MARK.flameOuter} fill={`url(#${id}flame)`} />
          <Path d={MARK.flameMiddle} fill={C.flameMiddle} />
          <Path d={MARK.flameCore} fill={`url(#${id}core)`} />
          {MARK.sparks.map((s) => (
            <Circle key={`${s.cx}-${s.cy}`} cx={s.cx} cy={s.cy} r={s.r} fill={s.fill} />
          ))}
        </G>
      </G>
    </Svg>
  );
}

export interface BrandLockupProps {
  /** Height of the app tile; the wordmark scales with it. */
  size?: number;
  showTagline?: boolean;
}

/** App tile + "CalTrack AI" wordmark (Sora), as in the brand design. */
export function BrandLockup({ size = 64, showTagline = true }: BrandLockupProps) {
  const styles = useStyles();
  const { scheme } = useTheme();
  const wordSize = Math.round(size * 0.5);
  return (
    <View
      style={styles.row}
      accessible
      accessibilityLabel="CalTrack AI. Track smarter. Burn brighter."
    >
      <BrandMark size={size} variant="tile" />
      <View style={styles.text}>
        <AppText
          style={[styles.word, { fontSize: wordSize, lineHeight: Math.round(wordSize * 1.2) }]}
          numberOfLines={1}
        >
          CalTrack{' '}
          <AppText
            style={[
              styles.accent,
              { fontSize: wordSize, color: scheme === 'dark' ? C.lime : C.wordmarkAccent },
            ]}
          >
            AI
          </AppText>
        </AppText>
        {showTagline ? (
          <AppText variant="footnote" color="textSecondary">
            Track smarter. Burn brighter.
          </AppText>
        ) : null}
      </View>
    </View>
  );
}

const useStyles = makeStyles((t) => ({
  row: { flexDirection: 'row', alignItems: 'center', gap: t.spacing.md },
  text: { flexShrink: 1, gap: t.spacing.xxs },
  // Sora is embedded by the expo-font plugin (see app.json); Inter is the fallback.
  word: { fontFamily: 'Sora', fontWeight: '800', letterSpacing: -0.8, color: t.colors.text },
  accent: { fontFamily: 'Sora', fontWeight: '400' },
}));
