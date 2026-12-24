import { View } from 'react-native';

import { makeStyles } from '@/theme';

import { AppText } from './AppText';

export interface SectionHeaderProps {
  title: string;
  description?: string;
}

export function SectionHeader({ title, description }: SectionHeaderProps) {
  const styles = useStyles();
  return (
    <View style={styles.container}>
      <AppText variant="title3" accessibilityRole="header">
        {title}
      </AppText>
      {description ? (
        <AppText variant="footnote" color="textSecondary">
          {description}
        </AppText>
      ) : null}
    </View>
  );
}

const useStyles = makeStyles((t) => ({
  container: { gap: t.spacing.xxs },
}));
