import { ActivityIndicator, Modal, View } from 'react-native';

import { makeStyles, useTheme } from '@/theme';

import { AppText } from './AppText';

export function BusyOverlay({ visible, message }: { visible: boolean; message: string }) {
  const styles = useStyles();
  const { colors } = useTheme();
  return (
    <Modal visible={visible} transparent animationType="fade" statusBarTranslucent>
      <View style={styles.backdrop} accessibilityViewIsModal accessibilityLiveRegion="polite">
        <View style={styles.card}>
          <ActivityIndicator size="large" color={colors.primary} />
          <AppText variant="callout" align="center">
            {message}
          </AppText>
        </View>
      </View>
    </Modal>
  );
}

const useStyles = makeStyles((t) => ({
  backdrop: { flex: 1, alignItems: 'center', justifyContent: 'center', backgroundColor: t.colors.overlay },
  card: {
    backgroundColor: t.colors.surface,
    borderRadius: t.radius.xl,
    padding: t.spacing.xxl,
    gap: t.spacing.lg,
    alignItems: 'center',
    maxWidth: 280,
  },
}));
