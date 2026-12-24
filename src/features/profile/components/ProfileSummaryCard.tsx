import type { LucideIcon } from 'lucide-react-native';
import Footprints from 'lucide-react-native/icons/footprints';
import Ruler from 'lucide-react-native/icons/ruler';
import Scale from 'lucide-react-native/icons/scale';
import Target from 'lucide-react-native/icons/target';
import { View } from 'react-native';

import { AppText, Button, Card, IconBadge, type IconBadgeProps } from '@/components/common';
import { makeStyles } from '@/theme';
import { formatCompact, formatDecimal } from '@/utils/format';

import { getActivityLabel, getGenderLabel, getGoalLabel } from '../profile.options';
import type { UserProfile } from '../profile.schema';

export interface ProfileSummaryCardProps {
  profile: UserProfile;
  onEdit: () => void;
}

export function ProfileSummaryCard({ profile, onEdit }: ProfileSummaryCardProps) {
  const styles = useStyles();

  return (
    <Card style={styles.card} testID="profile-summary-card">
      <View style={styles.header}>
        <IconBadge icon={Target} size={44} />
        <View style={styles.headerText}>
          <AppText variant="overline" color="textSecondary">
            Your goal
          </AppText>
          <AppText variant="title3" numberOfLines={2}>
            {getGoalLabel(profile.goal)}
          </AppText>
        </View>
        <Button
          label="Edit"
          variant="secondary"
          size="sm"
          onPress={onEdit}
          testID="profile-summary-edit"
        />
      </View>

      <View style={styles.stats}>
        <Stat
          icon={Scale}
          tone="primary"
          label="Weight"
          value={formatDecimal(profile.weightKg)}
          unit="kg"
        />
        <Stat
          icon={Ruler}
          tone="water"
          label="Height"
          value={formatDecimal(profile.heightCm)}
          unit="cm"
        />
        <Stat
          icon={Footprints}
          tone="steps"
          label="Steps"
          value={`${formatCompact(profile.dailyStepsMin)}–${formatCompact(profile.dailyStepsMax)}`}
        />
      </View>

      <AppText variant="footnote" color="textSecondary">
        {profile.age} yrs · {getGenderLabel(profile.gender)} ·{' '}
        {getActivityLabel(profile.activityLevel)}
      </AppText>
    </Card>
  );
}

interface StatProps {
  icon: LucideIcon;
  tone: IconBadgeProps['tone'];
  label: string;
  value: string;
  unit?: string;
}

function Stat({ icon, tone, label, value, unit }: StatProps) {
  const styles = useStyles();
  return (
    <View
      style={styles.stat}
      accessible
      accessibilityLabel={`${label} ${value}${unit ? ` ${unit}` : ''}`}
    >
      <IconBadge icon={icon} tone={tone} size={32} />
      <View>
        <AppText variant="caption" color="textSecondary">
          {label}
        </AppText>
        <AppText variant="callout" weight="semibold" tabular>
          {value}
          {unit ? (
            <AppText variant="caption" color="textSecondary">
              {` ${unit}`}
            </AppText>
          ) : null}
        </AppText>
      </View>
    </View>
  );
}

const useStyles = makeStyles((t) => ({
  card: { gap: t.spacing.lg },
  header: { flexDirection: 'row', alignItems: 'center', gap: t.spacing.md },
  headerText: { flex: 1, gap: t.spacing.xxs },
  stats: { flexDirection: 'row', justifyContent: 'space-between', gap: t.spacing.sm },
  stat: { flexDirection: 'row', alignItems: 'center', gap: t.spacing.sm, flexShrink: 1 },
}));
