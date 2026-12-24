import { FlashList, type FlashListRef } from '@shopify/flash-list';
import { useRouter } from 'expo-router';
import ChevronLeft from 'lucide-react-native/icons/chevron-left';
import Send from 'lucide-react-native/icons/send';
import Trash2 from 'lucide-react-native/icons/trash-2';
import { useRef, useState } from 'react';
import { ActivityIndicator, Alert, Pressable, TextInput, View } from 'react-native';
import { KeyboardAvoidingView } from 'react-native-keyboard-controller';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { AppText, Badge, Chip } from '@/components/common';
import { type ChatMessage, useAssistantStore } from '@/features/assistant/assistant.store';
import { haptics } from '@/services/haptics';
import { fontFamily, makeStyles, useTheme } from '@/theme';

const SUGGESTIONS = [
  'How much protein have I consumed today?',
  'How many calories can I consume today?',
  'How much protein is remaining?',
  'How many calories are in 150g rice?',
  'What should I eat for dinner?',
  'Is chapathi better than rice for my goal?',
  'Can I eat a protein bar?',
];

export default function AssistantScreen() {
  const styles = useStyles();
  const { colors } = useTheme();
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const messages = useAssistantStore((s) => s.messages);
  const pending = useAssistantStore((s) => s.pending);
  const send = useAssistantStore((s) => s.send);
  const clear = useAssistantStore((s) => s.clear);
  const [text, setText] = useState('');
  const listRef = useRef<FlashListRef<ChatMessage>>(null);

  const submit = (value: string) => {
    if (!value.trim() || pending) return;
    haptics.tap();
    setText('');
    send(value);
  };

  return (
    <KeyboardAvoidingView behavior="padding" style={styles.root}>
      <View style={[styles.header, { paddingTop: insets.top + 6 }]}>
        <Pressable onPress={() => router.back()} accessibilityRole="button" accessibilityLabel="Back" style={styles.headerButton}>
          <ChevronLeft size={24} color={colors.text} />
        </Pressable>
        <View style={styles.headerText}>
          <AppText variant="title3" accessibilityRole="header">
            Nutrition assistant
          </AppText>
          <AppText variant="caption" color="textSecondary">
            Uses your profile, targets and diary
          </AppText>
        </View>
        {messages.length ? (
          <Pressable
            onPress={() =>
              Alert.alert('Clear conversation?', undefined, [
                { text: 'Cancel', style: 'cancel' },
                { text: 'Clear', style: 'destructive', onPress: clear },
              ])
            }
            accessibilityRole="button"
            accessibilityLabel="Clear conversation"
            style={styles.headerButton}
          >
            <Trash2 size={20} color={colors.textSecondary} />
          </Pressable>
        ) : null}
      </View>

      <FlashList
        ref={listRef}
        data={messages}
        keyExtractor={(m) => m.id}
        renderItem={({ item }) => <Bubble message={item} />}
        contentContainerStyle={styles.list}
        keyboardShouldPersistTaps="handled"
        onContentSizeChange={() => listRef.current?.scrollToEnd({ animated: true })}
        ListEmptyComponent={
          <View style={styles.empty}>
            <AppText variant="subhead" color="textSecondary">
              Ask about your day, foods or meal ideas. Questions about your own numbers are answered on the
              phone from your diary; open questions use AI.
            </AppText>
            <View style={styles.suggestions}>
              {SUGGESTIONS.map((s) => (
                <Chip key={s} label={s} onPress={() => submit(s)} />
              ))}
            </View>
          </View>
        }
        ListFooterComponent={
          pending ? (
            <View style={styles.typing} accessibilityLabel="Assistant is thinking">
              <ActivityIndicator size="small" color={colors.primary} />
              <AppText variant="footnote" color="textSecondary">
                Thinking…
              </AppText>
            </View>
          ) : null
        }
      />

      <View style={[styles.composer, { paddingBottom: insets.bottom + 10 }]}>
        <TextInput
          value={text}
          onChangeText={setText}
          placeholder="Ask a question"
          placeholderTextColor={colors.textTertiary}
          style={styles.input}
          multiline
          maxLength={500}
          accessibilityLabel="Question"
          selectionColor={colors.primary}
          cursorColor={colors.primary}
          testID="assistant-input"
        />
        <Pressable
          onPress={() => submit(text)}
          disabled={!text.trim() || pending}
          accessibilityRole="button"
          accessibilityLabel="Send"
          style={[styles.send, (!text.trim() || pending) && styles.sendDisabled]}
          testID="assistant-send"
        >
          <Send size={18} color={colors.onPrimary} />
        </Pressable>
      </View>
    </KeyboardAvoidingView>
  );
}

function Bubble({ message }: { message: ChatMessage }) {
  const styles = useStyles();
  const mine = message.role === 'user';
  return (
    <View style={[styles.bubbleRow, mine && styles.bubbleRowMine]}>
      <View style={[styles.bubble, mine ? styles.bubbleMine : styles.bubbleTheirs, message.source === 'error' && styles.bubbleError]}>
        <AppText variant="subhead" color={mine ? 'onPrimary' : message.source === 'error' ? 'danger' : 'text'} selectable>
          {message.text}
        </AppText>
        {!mine && message.source === 'local' ? <Badge label="From your diary" tone="primary" /> : null}
        {!mine && message.source === 'ai' ? <Badge label="AI answer" /> : null}
      </View>
    </View>
  );
}

const useStyles = makeStyles((t) => ({
  root: { flex: 1, backgroundColor: t.colors.background },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: t.spacing.sm,
    paddingHorizontal: t.spacing.md,
    paddingBottom: t.spacing.sm,
    borderBottomWidth: 1,
    borderBottomColor: t.colors.border,
    backgroundColor: t.colors.background,
  },
  headerButton: { width: 44, height: 44, alignItems: 'center', justifyContent: 'center' },
  headerText: { flex: 1 },
  list: { padding: t.layout.screenPaddingX },
  empty: { gap: t.spacing.lg },
  suggestions: { flexDirection: 'row', flexWrap: 'wrap', gap: t.spacing.sm },
  typing: { flexDirection: 'row', alignItems: 'center', gap: t.spacing.sm, paddingVertical: t.spacing.md },
  bubbleRow: { flexDirection: 'row', marginBottom: t.spacing.md },
  bubbleRowMine: { justifyContent: 'flex-end' },
  bubble: { maxWidth: '86%', padding: t.spacing.md, borderRadius: t.radius.lg, gap: t.spacing.sm },
  bubbleMine: { backgroundColor: t.colors.primary, borderBottomRightRadius: t.radius.xs },
  bubbleTheirs: {
    backgroundColor: t.colors.surface,
    borderBottomLeftRadius: t.radius.xs,
    borderWidth: t.scheme === 'dark' ? 1 : 0,
    borderColor: t.colors.border,
  },
  bubbleError: { backgroundColor: t.colors.dangerSoft },
  composer: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    gap: t.spacing.sm,
    paddingHorizontal: t.layout.screenPaddingX,
    paddingTop: t.spacing.sm,
    borderTopWidth: 1,
    borderTopColor: t.colors.border,
    backgroundColor: t.colors.background,
  },
  input: {
    flex: 1,
    minHeight: 44,
    maxHeight: 120,
    fontFamily,
    fontSize: 16,
    color: t.colors.text,
    paddingHorizontal: t.spacing.lg,
    paddingVertical: t.spacing.sm + 2,
    borderRadius: 22,
    backgroundColor: t.colors.surface,
    borderWidth: 1,
    borderColor: t.colors.border,
  },
  send: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: t.colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  sendDisabled: { opacity: 0.4 },
}));
