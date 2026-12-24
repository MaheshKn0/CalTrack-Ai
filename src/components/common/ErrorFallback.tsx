import RotateCcw from 'lucide-react-native/icons/rotate-ccw';
import TriangleAlert from 'lucide-react-native/icons/triangle-alert';
import { View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { makeStyles } from '@/theme';
import { toErrorMessage } from '@/utils/errors';

import { AppText } from './AppText';
import { Button } from './Button';
import { IconBadge } from './IconBadge';

export interface ErrorFallbackProps {
  error: unknown;
  onRetry: () => void;
}

/** Full-screen fallback rendered by route error boundaries. */
export function ErrorFallback({ error, onRetry }: ErrorFallbackProps) {
  const styles = useStyles();
  const insets = useSafeAreaInsets();
  return (
    <View
      testID="error-fallback"
      style={[styles.container, { paddingTop: insets.top, paddingBottom: insets.bottom }]}
    >
      <IconBadge icon={TriangleAlert} tone="calories" size={64} />
      <View style={styles.text}>
        <AppText variant="title2" align="center" accessibilityRole="header">
          Something went wrong
        </AppText>
        <AppText variant="subhead" color="textSecondary" align="center">
          Your data is safe on this device. Try again, and restart the app if this keeps happening.
        </AppText>
        {__DEV__ ? (
          <AppText variant="footnote" color="danger" align="center" selectable>
            {toErrorMessage(error)}
          </AppText>
        ) : null}
      </View>
      <Button label="Try again" icon={RotateCcw} onPress={onRetry} testID="error-retry" />
    </View>
  );
}

const useStyles = makeStyles((t) => ({
  container: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: t.spacing.xl,
    paddingHorizontal: t.spacing.xxl,
    backgroundColor: t.colors.background,
  },
  text: { alignItems: 'center', gap: t.spacing.sm, maxWidth: 340 },
}));
