import { type BarcodeScanningResult, CameraView, useCameraPermissions } from 'expo-camera';
import { useRouter } from 'expo-router';
import ChevronLeft from 'lucide-react-native/icons/chevron-left';
import Flashlight from 'lucide-react-native/icons/flashlight';
import FlashlightOff from 'lucide-react-native/icons/flashlight-off';
import PackageSearch from 'lucide-react-native/icons/package-search';
import { useRef, useState } from 'react';
import { ActivityIndicator, Pressable, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { AppText, Button, Card, EmptyState } from '@/components/common';
import { BRAND_COLORS as C } from '@/constants/brand-mark';
import { findFoodByBarcode } from '@/database/foods-repository';
import { useFoodDraftStore } from '@/features/food-diary/food-draft.store';
import { useMealDateParams } from '@/features/food-diary/use-route-context';
import { candidateFromFood } from '@/features/food-search/candidates';
import { haptics } from '@/services/haptics';
import { candidateFromProduct, lookupBarcode } from '@/services/nutrition/open-food-facts';
import { makeStyles } from '@/theme';
import { reportError, toErrorMessage } from '@/utils/errors';

type Phase =
  | { kind: 'scanning' }
  | { kind: 'looking-up'; code: string }
  | { kind: 'not-found'; code: string }
  | { kind: 'error'; code: string; message: string };

/** Scans a packaged food barcode and looks up its nutrition. */
export default function ScannerScreen() {
  const styles = useStyles();
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { meal, date } = useMealDateParams();
  const [permission, requestPermission] = useCameraPermissions();
  const [torch, setTorch] = useState(false);
  const [phase, setPhase] = useState<Phase>({ kind: 'scanning' });
  const handling = useRef(false);
  const setCandidate = useFoodDraftStore((s) => s.setCandidate);
  const setManualPrefill = useFoodDraftStore((s) => s.setManualPrefill);

  const lookup = async (code: string) => {
    setPhase({ kind: 'looking-up', code });
    try {
      // Saved products and your own foods work offline.
      const saved = await findFoodByBarcode(code);
      if (saved) {
        setCandidate(candidateFromFood(saved));
        router.replace({ pathname: '/food/add', params: { meal, date } });
        return;
      }
      const product = await lookupBarcode(code);
      if (product?.complete) {
        setCandidate(candidateFromProduct(product));
        router.replace({ pathname: '/food/add', params: { meal, date } });
        return;
      }
      if (product) {
        // Found, but nutrition is incomplete: let the user fill in the gaps.
        setManualPrefill({
          barcode: code,
          name: product.name,
          brand: product.brand,
          servingGrams: 100,
          calories: product.per100.calories || undefined,
          protein: product.per100.protein,
          carbs: product.per100.carbs,
          fat: product.per100.fat,
          fiber: product.per100.fiber,
          sugar: product.per100.sugar,
          sodium: product.per100.sodium,
          origin: 'openfoodfacts',
        });
        router.replace({ pathname: '/food/manual', params: { meal, date, barcode: code } });
        return;
      }
      setPhase({ kind: 'not-found', code });
    } catch (error) {
      reportError(error, 'Barcode lookup');
      setPhase({ kind: 'error', code, message: toErrorMessage(error) });
    }
  };

  const onScanned = ({ data }: BarcodeScanningResult) => {
    if (handling.current || phase.kind !== 'scanning') return;
    const code = data.replace(/\D/g, '');
    if (code.length < 6) return;
    handling.current = true;
    haptics.success();
    lookup(code).finally(() => {
      handling.current = false;
    });
  };

  if (!permission) return <View style={styles.dark} />;

  if (!permission.granted) {
    return (
      <View style={[styles.centered, { paddingTop: insets.top }]}>
        <EmptyState
          icon={PackageSearch}
          title="Camera access needed"
          description={`CalTrack AI uses the camera only to read barcodes on food packs.`}
          action={{
            label: permission.canAskAgain ? 'Allow camera' : 'Go back',
            onPress: permission.canAskAgain ? requestPermission : () => router.back(),
          }}
        />
      </View>
    );
  }

  const scanning = phase.kind === 'scanning' || phase.kind === 'looking-up';

  return (
    <View style={styles.dark}>
      {scanning ? (
        <CameraView
          style={StyleSheet.absoluteFill}
          facing="back"
          enableTorch={torch}
          barcodeScannerSettings={{
            barcodeTypes: ['ean13', 'ean8', 'upc_a', 'upc_e'],
          }}
          onBarcodeScanned={phase.kind === 'scanning' ? onScanned : undefined}
        />
      ) : null}

      <View style={[styles.topBar, { paddingTop: insets.top + 8 }]}>
        <Pressable
          onPress={() => router.back()}
          accessibilityRole="button"
          accessibilityLabel="Back"
          style={styles.iconButton}
        >
          <ChevronLeft size={24} color="#fff" />
        </Pressable>
        {scanning ? (
          <Pressable
            onPress={() => setTorch((t) => !t)}
            accessibilityRole="button"
            accessibilityLabel={torch ? 'Turn flashlight off' : 'Turn flashlight on'}
            style={styles.iconButton}
          >
            {torch ? (
              <FlashlightOff size={22} color="#fff" />
            ) : (
              <Flashlight size={22} color="#fff" />
            )}
          </Pressable>
        ) : null}
      </View>

      {scanning ? (
        <View style={styles.frameWrap} pointerEvents="none">
          <View style={[styles.frame, styles.frameBarcode]} />
          <View style={styles.hint}>
            {phase.kind === 'looking-up' ? (
              <>
                <ActivityIndicator color="#fff" />
                <AppText variant="callout" style={styles.hintText}>
                  Looking up {phase.code}…
                </AppText>
              </>
            ) : (
              <AppText variant="callout" style={styles.hintText}>
                Point at the barcode on the pack
              </AppText>
            )}
          </View>
        </View>
      ) : (
        <View style={[styles.result, { paddingBottom: insets.bottom + 24 }]}>
          <Card style={styles.resultCard}>
            <>
                <AppText variant="title3">
                  {phase.kind === 'not-found' ? 'Product not found' : 'Lookup failed'}
                </AppText>
                <AppText variant="subhead" color="textSecondary">
                  {phase.kind === 'not-found'
                    ? `Code ${phase.code} is not in Open Food Facts yet. Enter the values from the pack once, and the next scan will find it.`
                    : phase.kind === 'error'
                      ? phase.message
                      : ''}
                </AppText>
                {phase.kind === 'not-found' || phase.kind === 'error' ? (
                  <Button
                    label="Enter values from the pack"
                    onPress={() =>
                      router.replace({
                        pathname: '/food/manual',
                        params: { meal, date, barcode: phase.code },
                      })
                    }
                    fullWidth
                  />
                ) : null}
                {phase.kind === 'error' ? (
                  <Button
                    label="Retry"
                    variant="secondary"
                    onPress={() => lookup(phase.code)}
                    fullWidth
                  />
                ) : null}
              </>
            <Button
              label="Scan again"
              variant="ghost"
              onPress={() => setPhase({ kind: 'scanning' })}
              fullWidth
            />
          </Card>
        </View>
      )}
    </View>
  );
}

const useStyles = makeStyles((t) => ({
  dark: { flex: 1, backgroundColor: '#000' },
  centered: { flex: 1, justifyContent: 'center', backgroundColor: t.colors.background },
  topBar: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingHorizontal: t.spacing.lg,
    zIndex: 2,
  },
  iconButton: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: 'rgba(0,0,0,0.45)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  frameWrap: {
    ...StyleSheet.absoluteFill,
    alignItems: 'center',
    justifyContent: 'center',
    gap: t.spacing.xl,
  },
  frame: { borderRadius: t.radius.lg, borderWidth: 3, borderColor: C.lime },
  frameBarcode: { width: '78%', height: 170 },
  hint: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: t.spacing.sm,
    paddingHorizontal: t.spacing.lg,
    paddingVertical: t.spacing.sm,
    borderRadius: t.radius.pill,
    backgroundColor: 'rgba(0,0,0,0.55)',
  },
  hintText: { color: '#fff' },
  result: {
    flex: 1,
    justifyContent: 'flex-end',
    paddingHorizontal: t.layout.screenPaddingX,
    backgroundColor: t.colors.background,
  },
  resultCard: { gap: t.spacing.md },
}));
