import type { ReactNode, Ref } from 'react';
import { View, type StyleProp, type ViewStyle } from 'react-native';
import { KeyboardAwareScrollView, type KeyboardAwareScrollViewRef } from 'react-native-keyboard-controller';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { makeStyles } from '@/theme';

import { AppText } from './AppText';

export interface ScreenProps {
  children: ReactNode;
  title?: string;
  subtitle?: string;
  headerRight?: ReactNode;
  /** Set when the screen is not inside the tab bar, which already pads the bottom. */
  bottomInset?: boolean;
  /** Set to false under a native stack header, which already handles the status bar. */
  topInset?: boolean;
  /** Content pinned below the scroll area (e.g. the primary action). */
  footer?: ReactNode;
  scrollable?: boolean;
  contentContainerStyle?: StyleProp<ViewStyle>;
  /** Access to the scroll view, e.g. to scroll back to the top. */
  scrollRef?: Ref<KeyboardAwareScrollViewRef>;
  testID?: string;
}

/**
 * Standard screen container: safe-area aware, keyboard aware, themed background,
 * with an optional large title that scrolls with the content.
 */
export function Screen({
  children,
  title,
  subtitle,
  headerRight,
  bottomInset = false,
  topInset = true,
  footer,
  scrollable = true,
  contentContainerStyle,
  scrollRef,
  testID,
}: ScreenProps) {
  const styles = useStyles();
  const insets = useSafeAreaInsets();
  const padding = {
    paddingTop: (topInset ? insets.top : 0) + styles.content.paddingTop,
    paddingBottom: (bottomInset && !footer ? insets.bottom : 0) + styles.content.paddingBottom,
  };

  const header =
    title || headerRight ? (
      <View style={styles.header}>
        <View style={styles.headerText}>
          {subtitle ? (
            <AppText variant="footnote" weight="medium" color="textSecondary">
              {subtitle}
            </AppText>
          ) : null}
          {title ? (
            <AppText variant="title1" accessibilityRole="header">
              {title}
            </AppText>
          ) : null}
        </View>
        {headerRight}
      </View>
    ) : null;

  const body = scrollable ? (
    <KeyboardAwareScrollView
      ref={scrollRef}
      testID={testID}
      style={styles.root}
      contentContainerStyle={[styles.content, padding, contentContainerStyle]}
      keyboardShouldPersistTaps="handled"
      keyboardDismissMode="interactive"
      showsVerticalScrollIndicator={false}
      bottomOffset={24}
    >
      {header}
      {children}
    </KeyboardAwareScrollView>
  ) : (
    <View testID={testID} style={[styles.root, styles.content, padding, contentContainerStyle]}>
      {header}
      {children}
    </View>
  );

  if (!footer) return body;
  return (
    <View style={styles.root}>
      {body}
      <View style={[styles.footer, { paddingBottom: (bottomInset ? insets.bottom : 0) + 12 }]}>
        {footer}
      </View>
    </View>
  );
}

const useStyles = makeStyles((t) => ({
  root: { flex: 1, backgroundColor: t.colors.background },
  content: {
    flexGrow: 1,
    paddingHorizontal: t.layout.screenPaddingX,
    paddingTop: t.spacing.lg,
    paddingBottom: t.spacing.xxxl,
    gap: t.spacing.xxl,
  },
  header: { flexDirection: 'row', alignItems: 'flex-end', gap: t.spacing.md },
  headerText: { flex: 1, gap: t.spacing.xxs },
  footer: {
    paddingHorizontal: t.layout.screenPaddingX,
    paddingTop: t.spacing.md,
    gap: t.spacing.sm,
    backgroundColor: t.colors.background,
    borderTopWidth: 1,
    borderTopColor: t.colors.border,
  },
}));
