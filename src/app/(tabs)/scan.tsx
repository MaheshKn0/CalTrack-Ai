import { useRouter } from 'expo-router';
import type { LucideIcon } from 'lucide-react-native';
import Camera from 'lucide-react-native/icons/camera';
import Images from 'lucide-react-native/icons/images';
import KeyRound from 'lucide-react-native/icons/key-round';
import PenLine from 'lucide-react-native/icons/pen-line';
import ReceiptText from 'lucide-react-native/icons/receipt-text';
import ScanBarcode from 'lucide-react-native/icons/scan-barcode';
import Search from 'lucide-react-native/icons/search';
import Sparkles from 'lucide-react-native/icons/sparkles';
import { useEffect, useState } from 'react';
import { Alert, View } from 'react-native';

import {
    AppText,
    Badge,
    Card,
    IconBadge,
    ListRow,
    PressableScale,
    Screen,
} from '@/components/common';
import { BusyOverlay } from '@/components/common/BusyOverlay';
import { mealForTime } from '@/constants/meals';
import { useFoodDraftStore } from '@/features/food-diary/food-draft.store';
import { readLabelWithCamera } from '@/features/food-scanner/read-label';
import { useScanSessionStore } from '@/features/food-scanner/scan-session.store';
import { useSearchableFoods } from '@/features/food-search/queries';
import { useAiStatus } from '@/services/ai';
import { pickImage } from '@/services/camera/image';
import { haptics } from '@/services/haptics';
import { makeStyles, useTheme } from '@/theme';
import { todayKey } from '@/utils/date';
import { reportError, toErrorMessage } from '@/utils/errors';

export default function ScanScreen() {
  const styles = useStyles();
  const router = useRouter();
  const configured = useAiStatus((s) => s.configured);
  const refreshAi = useAiStatus((s) => s.refresh);
  const analyzePhoto = useScanSessionStore((s) => s.analyzePhoto);
  const setManualPrefill = useFoodDraftStore((s) => s.setManualPrefill);
  const foods = useSearchableFoods();
  const [busy, setBusy] = useState<string | null>(null);
  const meal = mealForTime();
  const date = todayKey();

  useEffect(() => {
    refreshAi();
  }, [refreshAi]);

  const requireAi = () => {
    if (configured) return true;
    Alert.alert(
      'Connect AI first',
      'Photo and label analysis use Google Gemini with your own free API key. Search, barcodes and manual entry work without it.',
      [
        { text: 'Not now', style: 'cancel' },
        { text: 'Set up', onPress: () => router.push('/settings/ai') },
      ],
    );
    return false;
  };

  const scanPhoto = async (source: 'camera' | 'gallery') => {
    if (!requireAi()) return;
    try {
      const image = await pickImage(source);
      if (!image) return;
      haptics.tap();
      analyzePhoto(image, foods);
      router.push({ pathname: '/scan/review', params: { meal, date } });
    } catch (error) {
      reportError(error, 'Pick image');
      Alert.alert('Could not open the camera', toErrorMessage(error));
    }
  };

  const scanLabel = async () => {
    if (!requireAi()) return;
    try {
      setBusy('Reading the nutrition label…');
      const prefill = await readLabelWithCamera();
      if (!prefill) return;
      setManualPrefill(prefill);
      router.push({ pathname: '/food/manual', params: { meal, date } });
    } catch (error) {
      reportError(error, 'Read label');
      Alert.alert('Could not read the label', toErrorMessage(error));
    } finally {
      setBusy(null);
    }
  };

  return (
    <Screen title="Scan" subtitle="Log food fast" testID="scan-screen">
      <PrimaryAction
        icon={Camera}
        title="Snap your meal"
        description="Take a photo and get estimated calories, protein, carbs, fat and fiber for each food."
        onPress={() => scanPhoto('camera')}
        testID="scan-camera"
      />

      <View style={styles.grid}>
        <Tile
          icon={Images}
          title="From gallery"
          onPress={() => scanPhoto('gallery')}
          testID="scan-gallery"
        />
        <Tile
          icon={ScanBarcode}
          title="Scan barcode"
          onPress={() => router.push({ pathname: '/scan/barcode', params: { meal, date } })}
          testID="scan-barcode"
        />
        <Tile icon={ReceiptText} title="Nutrition label" onPress={scanLabel} testID="scan-label" />
        <Tile
          icon={Search}
          title="Search food"
          onPress={() => router.push({ pathname: '/food/search', params: { meal, date } })}
          testID="scan-search"
        />
      </View>

      <Card padding="sm">
        <ListRow
          icon={PenLine}
          title="Enter manually"
          subtitle="Type in values from any source"
          onPress={() => router.push({ pathname: '/food/manual', params: { meal, date } })}
        />
        {configured === false ? (
          <ListRow
            icon={KeyRound}
            tone="calories"
            title="Connect AI for photo analysis"
            subtitle="Add your free Gemini API key"
            onPress={() => router.push('/settings/ai')}
            testID="scan-setup-ai"
          />
        ) : null}
      </Card>

      <View style={styles.note}>
        <Badge label="About estimates" />
        <AppText variant="footnote" color="textSecondary">
          Photo results are AI estimates: portion sizes and recipes vary, so values are approximate.
          Review and adjust every item before adding. Photos are sent to Google Gemini for analysis;
          everything else stays on your phone.
        </AppText>
      </View>

      <BusyOverlay visible={busy != null} message={busy ?? ''} />
    </Screen>
  );
}

function PrimaryAction({
  icon: Icon,
  title,
  description,
  onPress,
  testID,
}: {
  icon: LucideIcon;
  title: string;
  description: string;
  onPress: () => void;
  testID?: string;
}) {
  const styles = useStyles();
  const { colors } = useTheme();
  return (
    <PressableScale
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={title}
      accessibilityHint={description}
      style={styles.primary}
      testID={testID}
    >
      <View style={styles.primaryIcon}>
        <Icon size={28} color={colors.onPrimary} strokeWidth={2.2} />
      </View>
      <View style={styles.primaryText}>
        <View style={styles.primaryTitle}>
          <AppText variant="title3" style={{ color: colors.onPrimary }}>
            {title}
          </AppText>
          <Sparkles size={16} color={colors.onPrimary} />
        </View>
        <AppText variant="footnote" style={{ color: colors.onPrimary, opacity: 0.85 }}>
          {description}
        </AppText>
      </View>
    </PressableScale>
  );
}

function Tile({
  icon,
  title,
  onPress,
  testID,
}: {
  icon: LucideIcon;
  title: string;
  onPress: () => void;
  testID?: string;
}) {
  const styles = useStyles();
  return (
    <PressableScale
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={title}
      style={styles.tile}
      testID={testID}
    >
      <IconBadge icon={icon} size={40} />
      <AppText variant="callout" weight="semibold">
        {title}
      </AppText>
    </PressableScale>
  );
}

const useStyles = makeStyles((t) => ({
  primary: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: t.spacing.lg,
    padding: t.spacing.xl,
    borderRadius: t.radius.xl,
    backgroundColor: t.colors.primary,
    boxShadow: t.shadows.floating,
  },
  primaryIcon: {
    width: 56,
    height: 56,
    borderRadius: 18,
    backgroundColor: 'rgba(255,255,255,0.18)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  primaryText: { flex: 1, gap: t.spacing.xs },
  primaryTitle: { flexDirection: 'row', alignItems: 'center', gap: t.spacing.xs },
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: t.spacing.md },
  tile: {
    flexBasis: '47%',
    flexGrow: 1,
    gap: t.spacing.md,
    padding: t.spacing.lg,
    borderRadius: t.radius.lg,
    backgroundColor: t.colors.surface,
    borderWidth: t.scheme === 'dark' ? 1 : 0,
    borderColor: t.colors.border,
    boxShadow: t.shadows.card,
  },
  note: { gap: t.spacing.sm },
}));
