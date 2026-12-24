import ExternalLink from 'lucide-react-native/icons/external-link';
import { useEffect, useState } from 'react';
import { Alert, Linking, View } from 'react-native';

import { AppText, Badge, Button, Card, Screen, TextField } from '@/components/common';
import { DEFAULT_AI_MODEL, getAiProvider, removeApiKey, saveApiKey, useAiStatus } from '@/services/ai';
import { haptics } from '@/services/haptics';
import { showToast } from '@/services/toast';
import { useSettingsStore } from '@/store/settings-store';
import { makeStyles } from '@/theme';
import { toErrorMessage } from '@/utils/errors';

const KEY_URL = 'https://aistudio.google.com/apikey';

export default function AiSettingsScreen() {
  const styles = useStyles();
  const configured = useAiStatus((s) => s.configured);
  const refresh = useAiStatus((s) => s.refresh);
  const model = useSettingsStore((s) => s.aiModel);
  const setModel = useSettingsStore((s) => s.setAiModel);
  const [key, setKey] = useState('');
  const [modelText, setModelText] = useState(model);
  const [testing, setTesting] = useState(false);

  useEffect(() => {
    refresh();
  }, [refresh]);

  const test = async () => {
    setTesting(true);
    try {
      await (await getAiProvider()).ping();
      haptics.success();
      Alert.alert('Connected', 'Gemini answered. Photo scanning and the assistant are ready.');
    } catch (error) {
      haptics.error();
      Alert.alert('Connection failed', toErrorMessage(error));
    } finally {
      setTesting(false);
    }
  };

  return (
    <Screen topInset={false} bottomInset testID="ai-settings-screen">
      <Card style={styles.card}>
        <View style={styles.status}>
          <AppText variant="title3">Google Gemini</AppText>
          <Badge label={configured ? 'Connected' : 'Not set up'} tone={configured ? 'primary' : 'warning'} />
        </View>
        <AppText variant="subhead" color="textSecondary">
          AI powers food photo analysis, nutrition label reading and open questions to the assistant. Use your
          own API key from Google AI Studio (there is a free tier). The key is stored encrypted on this phone
          only.
        </AppText>
        <Button label="Get an API key" icon={ExternalLink} variant="secondary" size="sm" onPress={() => Linking.openURL(KEY_URL)} />
      </Card>

      <Card style={styles.card}>
        <TextField
          label={configured ? 'Replace API key' : 'API key'}
          value={key}
          onChangeText={setKey}
          placeholder="Paste your key"
          secureTextEntry
          autoCapitalize="none"
          autoCorrect={false}
          testID="ai-key-input"
        />
        <Button
          label="Save key"
          disabled={key.trim().length < 20}
          onPress={async () => {
            await saveApiKey(key);
            setKey('');
            haptics.success();
            showToast('API key saved');
          }}
          fullWidth
          testID="ai-key-save"
        />
        {configured ? (
          <View style={styles.actions}>
            <Button label="Test connection" variant="secondary" loading={testing} onPress={test} style={styles.flex} />
            <Button
              label="Remove key"
              variant="danger"
              onPress={() =>
                Alert.alert('Remove API key?', 'AI features will stop working until you add a key again.', [
                  { text: 'Cancel', style: 'cancel' },
                  { text: 'Remove', style: 'destructive', onPress: () => removeApiKey() },
                ])
              }
              style={styles.flex}
            />
          </View>
        ) : null}
      </Card>

      <Card style={styles.card}>
        <TextField
          label="Model"
          value={modelText}
          onChangeText={setModelText}
          onBlur={() => setModel(modelText)}
          hint={`Default: ${DEFAULT_AI_MODEL}. Change only if Google retires this model.`}
          autoCapitalize="none"
          autoCorrect={false}
        />
      </Card>

      <AppText variant="footnote" color="textTertiary">
        {"Privacy: photos and your question context (targets and today's totals) are sent to Google only when you"}
        {' use an AI feature. Your diary, profile and history otherwise never leave the phone.'}
      </AppText>
    </Screen>
  );
}

const useStyles = makeStyles((t) => ({
  card: { gap: t.spacing.md },
  status: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  actions: { flexDirection: 'row', gap: t.spacing.md },
  flex: { flex: 1 },
}));
