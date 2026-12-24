import * as SplashScreen from 'expo-splash-screen';
import { StatusBar } from 'expo-status-bar';
import ArrowRight from 'lucide-react-native/icons/arrow-right';
import { useEffect, useRef, useState } from 'react';
import { Pressable, StyleSheet, Text, useWindowDimensions, View } from 'react-native';
import Animated, {
  Easing,
  useAnimatedProps,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withDelay,
  withRepeat,
  withSequence,
  withSpring,
  withTiming,
} from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Svg, { Circle, Defs, G, LinearGradient, Path, RadialGradient, Stop } from 'react-native-svg';

import { BRAND_COLORS as C, MARK } from '@/constants/brand-mark';
import { haptics } from '@/services/haptics';

const AnimatedPath = Animated.createAnimatedComponent(Path);

let nativeSplashHidden = false;
function hideNativeSplash() {
  if (nativeSplashHidden) return;
  nativeSplashHidden = true;
  requestAnimationFrame(() => SplashScreen.hide());
}

/** Length of the open ring arc (radius 72, ~288° sweep), used to "draw" it. */
const RING_LENGTH = 72 * (2 * Math.PI - 2 * Math.atan2(42, 58));
const { translate, scale, origin } = MARK.flameTransform;
const FLAME_TRANSFORM = `translate(${translate.join(' ')}) scale(${scale}) translate(${origin.join(' ')})`;

const T = {
  ring: { delay: 120, duration: 750 },
  flame: 760,
  word: 1150,
  tagline: 1350,
  button: 1550,
  /** Returning users: when the intro starts fading out. */
  autoDismiss: 2000,
  fadeOut: 320,
} as const;

export interface AnimatedSplashProps {
  /** First launch shows a "Get Started" button instead of continuing automatically. */
  firstLaunch: boolean;
  onFinish: () => void;
}

/**
 * Branded intro played on every cold start: the ring draws, the flame ignites,
 * then the "CalTrack AI" wordmark appears. Replaces the native splash, which is
 * a plain dark screen of the same colour so the hand-off is invisible.
 */
export function AnimatedSplash({ firstLaunch, onFinish }: AnimatedSplashProps) {
  const reduceMotion = useReducedMotion();
  const { width } = useWindowDimensions();
  const insets = useSafeAreaInsets();
  const markSize = Math.min(width * 0.46, 200);

  const ring = useSharedValue(0);
  const flame = useSharedValue(0);
  const flicker = useSharedValue(1);
  const word = useSharedValue(0);
  const tagline = useSharedValue(0);
  const button = useSharedValue(0);
  const container = useSharedValue(1);
  const [leaving, setLeaving] = useState(false);
  const finished = useRef(false);

  const finish = () => {
    if (finished.current) return;
    finished.current = true;
    setLeaving(true);
    container.set(withTiming(0, { duration: reduceMotion ? 0 : T.fadeOut }));
    setTimeout(onFinish, reduceMotion ? 0 : T.fadeOut);
  };

  useEffect(() => {
    if (reduceMotion) {
      ring.set(1);
      flame.set(1);
      word.set(1);
      tagline.set(1);
      button.set(1);
    } else {
      const ease = Easing.out(Easing.cubic);
      ring.set(
        withDelay(
          T.ring.delay,
          withTiming(1, { duration: T.ring.duration, easing: Easing.inOut(Easing.cubic) }),
        ),
      );
      flame.set(withDelay(T.flame, withSpring(1, { damping: 11, stiffness: 140, mass: 0.8 })));
      flicker.set(
        withDelay(
          T.flame + 500,
          withRepeat(
            withSequence(
              withTiming(1.05, { duration: 650, easing: Easing.inOut(Easing.sin) }),
              withTiming(0.97, { duration: 650, easing: Easing.inOut(Easing.sin) }),
            ),
            -1,
            true,
          ),
        ),
      );
      word.set(withDelay(T.word, withTiming(1, { duration: 450, easing: ease })));
      tagline.set(withDelay(T.tagline, withTiming(1, { duration: 450, easing: ease })));
      button.set(withDelay(T.button, withTiming(1, { duration: 450, easing: ease })));
    }
    if (firstLaunch) return;
    const timer = setTimeout(finish, reduceMotion ? 600 : T.autoDismiss);
    return () => clearTimeout(timer);
    // Plays once on mount; shared values and `finish` are stable for the intro's lifetime.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const ringProps = useAnimatedProps(() => ({
    strokeDashoffset: RING_LENGTH * (1 - ring.get()),
    // Hide the round line cap "dot" before drawing starts.
    opacity: ring.get() > 0.01 ? 1 : 0,
  }));
  const flameStyle = useAnimatedStyle(() => ({
    opacity: Math.min(1, flame.get() * 1.5),
    transform: [
      { translateY: (1 - flame.get()) * markSize * 0.08 },
      { scale: 0.35 + 0.65 * flame.get() },
      { scaleY: flicker.get() },
    ],
  }));
  const wordStyle = useAnimatedStyle(() => ({
    opacity: word.get(),
    transform: [{ translateY: (1 - word.get()) * 18 }],
  }));
  const taglineStyle = useAnimatedStyle(() => ({
    opacity: tagline.get(),
    transform: [{ translateY: (1 - tagline.get()) * 12 }],
  }));
  const buttonStyle = useAnimatedStyle(() => ({
    opacity: button.get(),
    transform: [{ translateY: (1 - button.get()) * 24 }],
  }));
  const containerStyle = useAnimatedStyle(() => ({ opacity: container.get() }));

  return (
    <Animated.View
      style={[styles.root, containerStyle]}
      pointerEvents={leaving ? 'none' : 'auto'}
      // Keep the native splash until this screen's first frame is on screen,
      // so nothing else ever shows in between.
      onLayout={hideNativeSplash}
      testID="animated-splash"
    >
      <StatusBar style="light" />
      <Pressable
        style={styles.center}
        onPress={firstLaunch ? undefined : finish}
        accessibilityLabel="CalTrack AI. Track smarter. Burn brighter."
        accessibilityHint={firstLaunch ? undefined : 'Tap to skip'}
      >
        <View style={{ width: markSize, height: markSize }}>
          <Svg
            width={markSize}
            height={markSize}
            viewBox="0 0 200 200"
            style={StyleSheet.absoluteFill}
          >
            <Defs>
              <LinearGradient id="splashRing" x1="0" y1="1" x2="1" y2="0">
                <Stop offset="0" stopColor={C.green} />
                <Stop offset="1" stopColor={C.lime} />
              </LinearGradient>
            </Defs>
            <AnimatedPath
              d={MARK.ring}
              fill="none"
              stroke="url(#splashRing)"
              strokeWidth={MARK.ringWidth}
              strokeLinecap="round"
              strokeDasharray={`${RING_LENGTH} ${RING_LENGTH}`}
              animatedProps={ringProps}
            />
          </Svg>

          <Animated.View style={[StyleSheet.absoluteFill, styles.flameOrigin, flameStyle]}>
            <Svg width={markSize} height={markSize} viewBox="0 0 200 200">
              <Defs>
                <RadialGradient id="splashGlow">
                  <Stop offset="0" stopColor={C.glow} stopOpacity={0.45} />
                  <Stop offset="1" stopColor="#FF5A1F" stopOpacity={0} />
                </RadialGradient>
                <LinearGradient id="splashFlame" x1="0" y1="0" x2="0" y2="1">
                  <Stop offset="0" stopColor={C.flameRed} />
                  <Stop offset="0.55" stopColor={C.flameOrange} />
                  <Stop offset="1" stopColor={C.flameAmber} />
                </LinearGradient>
                <RadialGradient id="splashCore" cx="0.5" cy="0.75" r="0.6">
                  <Stop offset="0" stopColor="#FFFFFF" />
                  <Stop offset="0.45" stopColor="#FFF08A" />
                  <Stop offset="1" stopColor="#FFC21F" />
                </RadialGradient>
              </Defs>
              <Circle
                cx={MARK.glow.cx}
                cy={MARK.glow.cy}
                r={MARK.glow.r + 6}
                fill="url(#splashGlow)"
              />
              <G transform={FLAME_TRANSFORM}>
                <Path d={MARK.flameOuter} fill="url(#splashFlame)" />
                <Path d={MARK.flameMiddle} fill={C.flameMiddle} />
                <Path d={MARK.flameCore} fill="url(#splashCore)" />
                {MARK.sparks.map((s) => (
                  <Circle key={`${s.cx}-${s.cy}`} cx={s.cx} cy={s.cy} r={s.r} fill={s.fill} />
                ))}
              </G>
            </Svg>
          </Animated.View>
        </View>

        <Animated.View style={wordStyle}>
          <Text style={styles.word} maxFontSizeMultiplier={1.2} accessibilityRole="header">
            CalTrack <Text style={styles.wordAccent}>AI</Text>
          </Text>
        </Animated.View>
        <Animated.View style={taglineStyle}>
          <Text style={styles.tagline} maxFontSizeMultiplier={1.3}>
            Track smarter. Burn brighter.
          </Text>
        </Animated.View>
      </Pressable>

      {firstLaunch ? (
        <Animated.View style={[styles.footer, { paddingBottom: insets.bottom + 28 }, buttonStyle]}>
          <Pressable
            onPress={() => {
              haptics.tap();
              finish();
            }}
            accessibilityRole="button"
            accessibilityLabel="Get started"
            style={({ pressed }) => [styles.button, pressed && styles.buttonPressed]}
            testID="splash-get-started"
          >
            <Text style={styles.buttonText} maxFontSizeMultiplier={1.3}>
              Get Started
            </Text>
            <ArrowRight size={20} color={C.ink} strokeWidth={2.5} />
          </Pressable>
          <Text style={styles.footnote} maxFontSizeMultiplier={1.3}>
            Your health data. Your privacy. Always.
          </Text>
        </Animated.View>
      ) : null}
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  root: { ...StyleSheet.absoluteFill, zIndex: 100, backgroundColor: C.ink },
  center: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: 28 },
  // Grow the flame from its base, not the middle of the box.
  flameOrigin: { transformOrigin: '50% 69%' },
  word: {
    fontFamily: 'Sora',
    fontWeight: '800',
    fontSize: 40,
    letterSpacing: -1.2,
    color: '#FFFFFF',
  },
  wordAccent: { fontFamily: 'Sora', fontWeight: '400', color: C.lime },
  tagline: { fontFamily: 'Inter', fontSize: 14, color: '#b0b7b4', marginTop: -20 },
  footer: { paddingHorizontal: 28, gap: 14, alignItems: 'center' },
  button: {
    alignSelf: 'stretch',
    height: 56,
    borderRadius: 999,
    backgroundColor: C.lime,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 10,
    boxShadow: '0px 10px 24px rgba(198, 244, 50, 0.25)',
  },
  buttonPressed: { opacity: 0.85, transform: [{ scale: 0.98 }] },
  buttonText: { fontFamily: 'Sora', fontWeight: '800', fontSize: 17, color: C.ink },
  footnote: { fontFamily: 'Inter', fontSize: 13, color: '#6E8379' },
});
