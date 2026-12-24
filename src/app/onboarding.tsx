import { View } from 'react-native';

import { AppText, BrandLockup, Screen } from '@/components/common';
import { DEFAULT_PROFILE, useProfileStore } from '@/features/profile';
import { ProfileForm } from '@/features/profile/components';
import { makeStyles } from '@/theme';

/** First-run profile setup. Saving flips the route guard and opens the tabs. */
export default function OnboardingScreen() {
  const styles = useStyles();
  const saveProfile = useProfileStore((s) => s.saveProfile);

  return (
    <Screen bottomInset testID="onboarding-screen">
      <View style={styles.hero}>
        <BrandLockup size={64} />
        <AppText variant="title1" accessibilityRole="header" style={styles.title}>
          Welcome! Let&apos;s personalize your experience.
        </AppText>
        <AppText variant="body" color="textSecondary" style={{ fontSize: 14 }}>
          Let&apos;s make your daily goals personal. You can always update your details later in
          Profile.
        </AppText>
      </View>

      <ProfileForm
        initialValues={DEFAULT_PROFILE}
        submitLabel="Save and Continue"
        onSave={saveProfile}
      />

      <AppText variant="footnote" color="textTertiary" align="center">
        All information you enter stays securely on this device.
      </AppText>
    </Screen>
  );
}

const useStyles = makeStyles((t) => ({
  hero: { gap: t.spacing.md, paddingTop: t.spacing.lg },
  title: { marginTop: t.spacing.md },
}));
