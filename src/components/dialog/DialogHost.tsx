import CircleAlert from 'lucide-react-native/icons/circle-alert';
import CircleCheck from 'lucide-react-native/icons/circle-check';
import Info from 'lucide-react-native/icons/info';
import Trash2 from 'lucide-react-native/icons/trash-2';
import { Modal, Pressable, View } from 'react-native';
import Animated, { FadeIn, ZoomIn } from 'react-native-reanimated';

import { AppText, Button } from '@/components/common';
import { BRAND_COLORS as C } from '@/constants/brand-mark';
import { makeStyles, useTheme } from '@/theme';
import { withAlpha } from '@/utils/color';

import { type DialogAction, type DialogTone, useDialogStore } from './dialog.store';

const DEFAULT_ICON = { default: Info, success: CircleCheck, warning: CircleAlert, danger: Trash2, brand: Info } as const;

/** Renders the dialog queue. Mount once at the root of the app. */
export function DialogHost() {
  const current = useDialogStore((s) => s.queue[0]);
  const close = useDialogStore((s) => s.close);
  const styles = useStyles();
  const { colors } = useTheme();

  const actions: DialogAction[] = current?.actions?.length ? current.actions : [{ label: 'OK' }];
  const cancel = actions.find((a) => a.style === 'cancel');
  const dismissible = current?.dismissible ?? true;

  const run = (action?: DialogAction) => {
    close();
    action?.onPress?.();
  };
  const dismiss = () => {
    if (!dismissible) return;
    run(cancel);
  };

  const tone: DialogTone = current?.tone ?? (actions.some((a) => a.style === 'destructive') ? 'danger' : 'default');
  const toneColor = {
    default: colors.primary,
    success: C.green,
    warning: colors.warning,
    danger: colors.danger,
    brand: C.flameOrange,
  }[tone];
  const Icon = current?.icon ?? DEFAULT_ICON[tone];
  const sideBySide = actions.length === 2;

  return (
    <Modal visible={!!current} transparent animationType="none" statusBarTranslucent onRequestClose={dismiss}>
      {current ? (
        <Animated.View entering={FadeIn.duration(160)} style={styles.backdrop}>
          <Pressable style={styles.dismissArea} onPress={dismiss} accessibilityLabel="Close dialog" />
          <Animated.View
            key={current.id}
            entering={ZoomIn.duration(180)}
            style={styles.card}
            accessibilityViewIsModal
            accessibilityLiveRegion="polite"
            testID="app-dialog"
          >
            <View style={[styles.iconWrap, { backgroundColor: withAlpha(toneColor, 0.14) }]}>
              <Icon size={26} color={toneColor} strokeWidth={2.3} />
            </View>
            <AppText variant="title3" align="center" accessibilityRole="header">
              {current.title}
            </AppText>
            {current.message ? (
              <AppText variant="subhead" color="textSecondary" align="center">
                {current.message}
              </AppText>
            ) : null}

            <View style={[styles.actions, sideBySide && styles.actionsRow]}>
              {(sideBySide ? actions : [...actions].reverse()).map((action) => (
                <Button
                  key={action.label}
                  label={action.label}
                  variant={action.style === 'cancel' ? 'secondary' : action.style === 'destructive' ? 'danger' : 'primary'}
                  onPress={() => run(action)}
                  fullWidth={!sideBySide}
                  style={sideBySide ? styles.flex : undefined}
                  testID={`dialog-${action.label.toLowerCase().replace(/\s+/g, '-')}`}
                />
              ))}
            </View>
          </Animated.View>
        </Animated.View>
      ) : null}
    </Modal>
  );
}

const useStyles = makeStyles((t) => ({
  backdrop: { flex: 1, justifyContent: 'center', padding: t.spacing.xxl, backgroundColor: t.colors.overlay },
  dismissArea: { position: 'absolute', top: 0, left: 0, right: 0, bottom: 0 },
  card: {
    alignItems: 'center',
    gap: t.spacing.md,
    padding: t.spacing.xxl,
    paddingTop: t.spacing.xl,
    borderRadius: t.radius.xl,
    backgroundColor: t.colors.surface,
    borderWidth: t.scheme === 'dark' ? 1 : 0,
    borderColor: t.colors.border,
    boxShadow: '0px 20px 40px rgba(7, 20, 15, 0.25)',
  },
  iconWrap: {
    width: 56,
    height: 56,
    borderRadius: 28,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: t.spacing.xs,
  },
  actions: { alignSelf: 'stretch', gap: t.spacing.sm, marginTop: t.spacing.sm },
  actionsRow: { flexDirection: 'row', gap: t.spacing.md },
  flex: { flex: 1 },
}));
