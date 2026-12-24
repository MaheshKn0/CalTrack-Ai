import { useState } from 'react';
import { KeyboardAvoidingView, Modal, Pressable, View } from 'react-native';

import { makeStyles } from '@/theme';

import { AppText } from './AppText';
import { Button } from './Button';
import { NumberField } from './NumberField';

export interface NumberPromptModalProps {
  visible: boolean;
  title: string;
  label: string;
  suffix?: string;
  initialValue: number;
  decimal?: boolean;
  min?: number;
  max?: number;
  onCancel: () => void;
  onSubmit: (value: number) => void;
}

/** Small dialog for entering one number (Android has no Alert.prompt). */
export function NumberPromptModal({ visible, onCancel, ...rest }: NumberPromptModalProps) {
  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={onCancel} statusBarTranslucent>
      {visible ? <PromptBody onCancel={onCancel} {...rest} /> : null}
    </Modal>
  );
}

function PromptBody({
  title,
  label,
  suffix,
  initialValue,
  decimal,
  min = 0,
  max = Number.MAX_SAFE_INTEGER,
  onCancel,
  onSubmit,
}: Omit<NumberPromptModalProps, 'visible'>) {
  const styles = useStyles();
  const [value, setValue] = useState(initialValue);
  const valid = Number.isFinite(value) && value >= min && value <= max;

  return (
    <KeyboardAvoidingView behavior="padding" style={styles.backdrop}>
      <Pressable style={styles.dismiss} onPress={onCancel} accessibilityLabel="Close" />
      <View style={styles.card}>
        <AppText variant="title3" accessibilityRole="header">
          {title}
        </AppText>
        <NumberField
          label={label}
          suffix={suffix}
          value={value}
          decimal={decimal}
          onChangeValue={setValue}
          autoFocus
          selectTextOnFocus
          error={valid ? undefined : `Enter a value between ${min} and ${max.toLocaleString('en-IN')}`}
          onSubmitEditing={() => valid && onSubmit(value)}
        />
        <View style={styles.actions}>
          <Button label="Cancel" variant="secondary" onPress={onCancel} style={styles.action} />
          <Button label="Save" disabled={!valid} onPress={() => onSubmit(value)} style={styles.action} />
        </View>
      </View>
    </KeyboardAvoidingView>
  );
}

const useStyles = makeStyles((t) => ({
  backdrop: { flex: 1, justifyContent: 'center', padding: t.spacing.xxl, backgroundColor: t.colors.overlay },
  dismiss: { position: 'absolute', top: 0, left: 0, right: 0, bottom: 0 },
  card: { backgroundColor: t.colors.surface, borderRadius: t.radius.xl, padding: t.spacing.xl, gap: t.spacing.lg },
  actions: { flexDirection: 'row', gap: t.spacing.md },
  action: { flex: 1 },
}));
