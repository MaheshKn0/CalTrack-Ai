import { useRouter } from 'expo-router';
import ChevronLeft from 'lucide-react-native/icons/chevron-left';
import type { ReactNode } from 'react';
import { Pressable, Text, View } from 'react-native';

import { fontFamily, makeStyles } from '@/theme';

import { ON_DARK } from './HeroPanel';

export interface HeroNavBarProps {
  title: string;
  subtitle?: string;
  right?: ReactNode;
}

/** Back button and title for stack screens that open with a dark hero instead of a native header. */
export function HeroNavBar({ title, subtitle, right }: HeroNavBarProps) {
  const styles = useStyles();
  const router = useRouter();
  return (
    <View style={styles.bar}>
      <Pressable
        onPress={() => router.back()}
        accessibilityRole="button"
        accessibilityLabel="Back"
        hitSlop={8}
        style={styles.back}
        testID="hero-back"
      >
        <ChevronLeft size={22} color={ON_DARK.primary} />
      </Pressable>
      <View style={styles.text}>
        <Text style={styles.title} accessibilityRole="header" numberOfLines={1} maxFontSizeMultiplier={1.3}>
          {title}
        </Text>
        {subtitle ? (
          <Text style={styles.subtitle} numberOfLines={1} maxFontSizeMultiplier={1.3}>
            {subtitle}
          </Text>
        ) : null}
      </View>
      {right}
    </View>
  );
}

const useStyles = makeStyles((t) => ({
  bar: { flexDirection: 'row', alignItems: 'center', gap: t.spacing.md },
  back: {
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(255, 255, 255, 0.10)',
  },
  text: { flex: 1 },
  title: { fontFamily: 'Sora', fontSize: 22, fontWeight: '800', letterSpacing: -0.5, color: ON_DARK.primary },
  subtitle: { fontFamily, fontSize: 13, color: ON_DARK.secondary },
}));
