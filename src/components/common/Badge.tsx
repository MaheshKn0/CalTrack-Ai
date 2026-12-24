import { View } from 'react-native';

import { makeStyles } from '@/theme';

import { AppText } from './AppText';

export interface BadgeProps {
  label: string;
  tone?: 'primary' | 'warning' | 'neutral';
}

/** Small uppercase tag, e.g. "AI estimate" or "Raw". */
export function Badge({ label, tone = 'neutral' }: BadgeProps) {
  const styles = useStyles();
  return (
    <View style={[styles.badge, styles[tone]]}>
      <AppText
        variant="overline"
        color={tone === 'primary' ? 'primary' : tone === 'warning' ? 'warning' : 'textSecondary'}
      >
        {label}
      </AppText>
    </View>
  );
}

const useStyles = makeStyles((t) => ({
  badge: {
    alignSelf: 'flex-start',
    paddingHorizontal: t.spacing.sm,
    paddingVertical: t.spacing.xxs + 1,
    borderRadius: t.radius.pill,
  },
  primary: { backgroundColor: t.colors.primarySoft },
  warning: { backgroundColor: t.scheme === 'dark' ? 'rgba(251, 191, 36, 0.14)' : '#FEF3C7' },
  neutral: { backgroundColor: t.colors.surfaceMuted },
}));
