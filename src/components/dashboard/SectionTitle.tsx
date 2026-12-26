import { View } from 'react-native';

import { AppText } from '@/components/common';
import { BRAND_COLORS as C } from '@/constants/brand-mark';
import { makeStyles, useTheme } from '@/theme';

export interface SectionTitleProps {
  title: string;
  /** Short summary shown in a brand pill on the right, e.g. "1,250 kcal". */
  meta?: string;
}

export function SectionTitle({ title, meta }: SectionTitleProps) {
  const styles = useStyles();
  const { scheme } = useTheme();
  return (
    <View style={styles.row}>
      <View style={styles.titleRow}>
        <View style={styles.bar} />
        <AppText variant="title3" accessibilityRole="header">
          {title}
        </AppText>
      </View>
      {meta ? (
        <View style={styles.pill}>
          <AppText
            variant="caption"
            weight="semibold"
            tabular
            style={{ color: scheme === 'dark' ? C.lime : C.wordmarkAccent }}
          >
            {meta}
          </AppText>
        </View>
      ) : null}
    </View>
  );
}

const useStyles = makeStyles((t) => ({
  row: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: t.spacing.md },
  titleRow: { flexDirection: 'row', alignItems: 'center', gap: t.spacing.sm },
  bar: { width: 4, height: 18, borderRadius: 2, backgroundColor: C.green },
  pill: {
    paddingHorizontal: t.spacing.md,
    paddingVertical: t.spacing.xs,
    borderRadius: t.radius.pill,
    backgroundColor: t.scheme === 'dark' ? 'rgba(198, 244, 50, 0.12)' : 'rgba(20, 184, 106, 0.12)',
  },
}));
