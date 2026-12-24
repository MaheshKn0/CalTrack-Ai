import { zodResolver } from '@hookform/resolvers/zod';
import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { Keyboard } from 'react-native';

import { haptics } from '@/services/haptics';
import { reportError } from '@/utils/errors';

import { type ProfileInput, profileSchema } from '../profile.schema';

interface UseProfileFormOptions {
  initialValues: ProfileInput;
  onSave: (values: ProfileInput) => void;
  /**
   * Keep the button busy after a successful save. Used on first-run setup,
   * where saving navigates away, so the button never flips back to enabled.
   */
  keepBusyAfterSave?: boolean;
}

/** Waits until the next frame has been drawn, so a loading state is visible. */
const nextFrame = () => new Promise<void>((resolve) => requestAnimationFrame(() => resolve()));

/** Form state and submit handling for profile setup and editing. */
export function useProfileForm({
  initialValues,
  onSave,
  keepBusyAfterSave = false,
}: UseProfileFormOptions) {
  const form = useForm<ProfileInput>({
    resolver: zodResolver(profileSchema),
    defaultValues: initialValues,
    mode: 'onTouched',
  });
  const [saving, setSaving] = useState(false);

  const handleValid = async (values: ProfileInput) => {
    setSaving(true);
    // Show the spinner before the synchronous save and the navigation it triggers.
    await nextFrame();
    try {
      onSave(values);
      haptics.success();
      // Saved values become the new baseline so `isDirty` resets.
      form.reset(values);
      if (!keepBusyAfterSave) setSaving(false);
    } catch (error) {
      reportError(error, 'Saving profile failed');
      haptics.error();
      setSaving(false);
    }
  };

  const submit = () => {
    if (saving) return;
    // Blur the focused field first so its value is committed and errors are visible.
    Keyboard.dismiss();
    form.handleSubmit(handleValid, () => haptics.error())();
  };

  const restore = (values: ProfileInput) => form.reset(values, { keepDefaultValues: true });

  return { form, submit, restore, saving };
}
