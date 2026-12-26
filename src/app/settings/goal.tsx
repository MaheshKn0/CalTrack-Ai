import { useIsFocused, useRouter } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { Text, View } from 'react-native';

import { HeroNavBar } from '@/components/brand/HeroNavBar';
import { HeroPanel, ON_DARK } from '@/components/brand/HeroPanel';
import { Screen } from '@/components/common';
import { BRAND_COLORS as C } from '@/constants/brand-mark';
import { getGoalLabel, toProfileInput, useProfile, useProfileStore } from '@/features/profile';
import { ProfileForm } from '@/features/profile/components';
import { showToast } from '@/services/toast';
import { fontFamily, makeStyles } from '@/theme';

/** Change the goal and body details that the daily targets are calculated from. */
export default function GoalScreen() {
  const styles = useStyles();
  const router = useRouter();
  const focused = useIsFocused();
  const profile = useProfile();
  const saveProfile = useProfileStore((s) => s.saveProfile);
  if (!profile) return null;

  return (
    <Screen bottomInset testID="goal-screen">
      {focused ? <StatusBar style="light" /> : null}
      <HeroPanel glow={{ x: 0.85, y: 0 }}>
        <HeroNavBar title="Goal & body" subtitle="Your targets are calculated from these" />
        <View style={styles.current}>
          <Text style={styles.label}>CURRENT GOAL</Text>
          <Text style={styles.goal} maxFontSizeMultiplier={1.3}>
            🎯 {getGoalLabel(profile.goal)}
          </Text>
        </View>
      </HeroPanel>

      <ProfileForm
        key={profile.updatedAt}
        initialValues={toProfileInput(profile)}
        submitLabel="Save changes"
        requireChanges
        showRestoreDefaults
        onSave={(values) => {
          saveProfile(values);
          showToast('Saved · daily targets updated');
          router.back();
        }}
      />
    </Screen>
  );
}

const useStyles = makeStyles((t) => ({
  current: {
    gap: t.spacing.xs,
    padding: t.spacing.lg,
    borderRadius: t.radius.lg,
    backgroundColor: 'rgba(255, 255, 255, 0.06)',
    borderWidth: 1,
    borderColor: 'rgba(198, 244, 50, 0.25)',
  },
  label: { fontFamily, fontSize: 11, fontWeight: '600', letterSpacing: 0.8, color: ON_DARK.secondary },
  goal: { fontFamily: 'Sora', fontSize: 18, fontWeight: '800', color: C.lime },
}));
