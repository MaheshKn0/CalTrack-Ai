import { Switch, View } from 'react-native';

import { haptics } from '@/services/haptics';
import { makeStyles, useTheme } from '@/theme';

import { AppText } from './AppText';

export interface SwitchRowProps {
  label: string;
  description?: string;
  value: boolean;
  onValueChange: (value: boolean) => void;
  testID?: string;
}

export function SwitchRow({ label, description, value, onValueChange, testID }: SwitchRowProps) {
  const styles = useStyles();
  const { colors } = useTheme();
  return (
    <View style={styles.row}>
      <View style={styles.text}>
        <AppText variant="callout">{label}</AppText>
        {description ? (
          <AppText variant="footnote" color="textSecondary">
            {description}
          </AppText>
        ) : null}
      </View>
      <Switch
        testID={testID}
        accessibilityLabel={label}
        accessibilityHint={description}
        value={value}
        onValueChange={(next) => {
          onValueChange(next);
          haptics.selection();
        }}
        trackColor={{ false: colors.borderStrong, true: colors.primary }}
        thumbColor={colors.surface}
      />
    </View>
  );
}

const useStyles = makeStyles((t) => ({
  row: { flexDirection: 'row', alignItems: 'center', gap: t.spacing.md },
  text: { flex: 1, gap: t.spacing.xxs },
}));
