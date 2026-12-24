import type { LucideIcon } from 'lucide-react-native';
import { View } from 'react-native';

import { makeStyles } from '@/theme';

import { AppText } from './AppText';
import { Button } from './Button';
import { IconBadge } from './IconBadge';

export interface EmptyStateProps {
  icon: LucideIcon;
  title: string;
  description: string;
  /** Small tag above the title, e.g. "Coming in Phase 3". */
  badge?: string;
  action?: { label: string; onPress: () => void; testID?: string };
  testID?: string;
}

export function EmptyState({ icon, title, description, badge, action, testID }: EmptyStateProps) {
  const styles = useStyles();
  return (
    <View testID={testID} style={styles.container}>
      <IconBadge icon={icon} size={64} />
      <View style={styles.text}>
        {badge ? (
          <View style={styles.badge}>
            <AppText variant="overline" color="primary">
              {badge}
            </AppText>
          </View>
        ) : null}
        <AppText variant="title2" align="center" accessibilityRole="header">
          {title}
        </AppText>
        <AppText variant="subhead" color="textSecondary" align="center">
          {description}
        </AppText>
      </View>
      {action ? (
        <Button label={action.label} onPress={action.onPress} testID={action.testID} />
      ) : null}
    </View>
  );
}

const useStyles = makeStyles((t) => ({
  container: {
    alignItems: 'center',
    gap: t.spacing.xl,
    paddingVertical: t.spacing.xxxl,
    paddingHorizontal: t.spacing.xxl,
  },
  text: { alignItems: 'center', gap: t.spacing.sm, maxWidth: 320 },
  badge: {
    paddingHorizontal: t.spacing.md,
    paddingVertical: t.spacing.xs,
    borderRadius: t.radius.pill,
    backgroundColor: t.colors.primarySoft,
    marginBottom: t.spacing.xs,
  },
}));
