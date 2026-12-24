import Constants from 'expo-constants';
import { useRouter } from 'expo-router';
import Footprints from 'lucide-react-native/icons/footprints';
import KeyRound from 'lucide-react-native/icons/key-round';
import Scale from 'lucide-react-native/icons/scale';
import Sparkles from 'lucide-react-native/icons/sparkles';
import Target from 'lucide-react-native/icons/target';
import { useEffect } from 'react';
import { View } from 'react-native';

import { AppText, BrandLockup, Card, ListRow, Screen, SectionHeader } from '@/components/common';
import { useDailyTargets } from '@/features/nutrition/use-daily-targets';
import { toProfileInput, useProfile, useProfileStore } from '@/features/profile';
import { ProfileForm } from '@/features/profile/components';
import { PreferencesSection } from '@/features/settings/components/PreferencesSection';
import { useAiStatus } from '@/services/ai';
import { showToast } from '@/services/toast';
import { useSettingsStore } from '@/store/settings-store';
import { makeStyles } from '@/theme';
import { formatInteger } from '@/utils/format';

export default function ProfileScreen() {
  const styles = useStyles();
  const router = useRouter();
  const profile = useProfile();
  const saveProfile = useProfileStore((s) => s.saveProfile);
  const resolved = useDailyTargets();
  const aiConfigured = useAiStatus((s) => s.configured);
  const refreshAi = useAiStatus((s) => s.refresh);
  const stepsSource = useSettingsStore((s) => s.stepsSource);

  useEffect(() => {
    refreshAi();
  }, [refreshAi]);

  // The tabs are only reachable once a profile exists (see the root layout guard).
  if (!profile) return null;

  return (
    <Screen title="Profile" subtitle="Personal details" testID="profile-screen">
      <View style={styles.section}>
        <SectionHeader title="Plan and data" />
        <Card padding="sm">
          <ListRow
            icon={Target}
            title="Daily targets"
            subtitle={
              resolved
                ? `${formatInteger(resolved.targets.calories)} kcal · ${resolved.targets.protein} g protein${resolved.isCustom ? ' · custom' : ''}`
                : undefined
            }
            onPress={() => router.push('/targets')}
            testID="profile-targets"
          />
          <ListRow
            icon={Scale}
            title="Weight log"
            subtitle={`${profile.weightKg} kg`}
            onPress={() => router.push('/weight')}
          />
          <ListRow
            icon={Footprints}
            tone="steps"
            title="Step tracking"
            subtitle={
              stepsSource === 'health-connect'
                ? 'Automatic via Health Connect'
                : 'Manual: tap to connect Health Connect'
            }
            onPress={() => router.push('/settings/steps')}
            testID="profile-steps"
          />
          <ListRow
            icon={Sparkles}
            title="Nutrition assistant"
            onPress={() => router.push('/assistant')}
          />
          <ListRow
            icon={KeyRound}
            tone={aiConfigured ? 'primary' : 'calories'}
            title="AI settings"
            subtitle={aiConfigured ? 'Gemini connected' : 'Not set up: needed for photo scanning'}
            onPress={() => router.push('/settings/ai')}
            testID="profile-ai"
          />
        </Card>
      </View>

      <ProfileForm
        // Remount with fresh defaults whenever the saved profile changes.
        key={profile.updatedAt}
        initialValues={toProfileInput(profile)}
        submitLabel="Save changes"
        requireChanges
        showRestoreDefaults
        onSave={(values) => {
          saveProfile(values);
          showToast('Profile saved · targets updated');
        }}
      />

      <PreferencesSection />

      <View style={styles.about}>
        <BrandLockup size={40} showTagline={false} />
        <AppText variant="footnote" color="textTertiary" align="center">
          Version {Constants.expoConfig?.version ?? ''} · All data is stored on this device
        </AppText>
      </View>
    </Screen>
  );
}

const useStyles = makeStyles((t) => ({
  section: { gap: t.spacing.md },
  about: { alignItems: 'center', gap: t.spacing.sm, paddingVertical: t.spacing.md },
}));
