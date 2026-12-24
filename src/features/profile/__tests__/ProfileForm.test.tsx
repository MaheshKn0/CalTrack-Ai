import { render, screen, userEvent } from '@testing-library/react-native';

import { ProfileForm } from '../components/ProfileForm';
import { DEFAULT_PROFILE } from '../profile.defaults';

describe('ProfileForm', () => {
  it('pre-fills the starting values', async () => {
    await render(
      <ProfileForm
        initialValues={DEFAULT_PROFILE}
        submitLabel="Start tracking"
        onSave={jest.fn()}
      />,
    );

    expect(screen.getByLabelText('Age')).toHaveDisplayValue('25');
    expect(screen.getByLabelText('Height')).toHaveDisplayValue('155');
    expect(screen.getByLabelText('Weight')).toHaveDisplayValue('60');
    expect(screen.getByLabelText('From')).toHaveDisplayValue('10000');
    expect(screen.getByLabelText('To')).toHaveDisplayValue('12000');
    expect(screen.getByRole('radio', { name: 'Male' })).toBeChecked();
    expect(screen.getByRole('radio', { name: 'Lose belly fat & build muscle' })).toBeChecked();
    expect(screen.getByRole('radio', { name: 'Active' })).toBeChecked();
  });

  it('saves edited values', async () => {
    const user = userEvent.setup();
    const onSave = jest.fn();
    await render(
      <ProfileForm initialValues={DEFAULT_PROFILE} submitLabel="Start tracking" onSave={onSave} />,
    );

    await user.clear(screen.getByLabelText('Weight'));
    await user.type(screen.getByLabelText('Weight'), '62.5');
    await user.press(screen.getByRole('radio', { name: 'Female' }));
    await user.press(screen.getByRole('radio', { name: 'Moderately active' }));
    await user.press(screen.getByRole('button', { name: 'Start tracking' }));

    expect(onSave).toHaveBeenCalledTimes(1);
    expect(onSave).toHaveBeenCalledWith({
      ...DEFAULT_PROFILE,
      weightKg: 62.5,
      gender: 'female',
      activityLevel: 'moderate',
    });
  });

  it('blocks saving and shows an error when a field is invalid', async () => {
    const user = userEvent.setup();
    const onSave = jest.fn();
    await render(
      <ProfileForm initialValues={DEFAULT_PROFILE} submitLabel="Start tracking" onSave={onSave} />,
    );

    await user.clear(screen.getByLabelText('Age'));
    await user.press(screen.getByRole('button', { name: 'Start tracking' }));

    expect(await screen.findByText('Enter your age')).toBeOnTheScreen();
    expect(onSave).not.toHaveBeenCalled();
  });

  it('validates the step range across fields', async () => {
    const user = userEvent.setup();
    const onSave = jest.fn();
    await render(
      <ProfileForm initialValues={DEFAULT_PROFILE} submitLabel="Start tracking" onSave={onSave} />,
    );

    await user.clear(screen.getByLabelText('From'));
    await user.type(screen.getByLabelText('From'), '15000');
    await user.press(screen.getByRole('button', { name: 'Start tracking' }));

    expect(await screen.findByText('Must be at least the minimum')).toBeOnTheScreen();
    expect(onSave).not.toHaveBeenCalled();
  });

  it('enables save in edit mode only after a change', async () => {
    const user = userEvent.setup();
    await render(
      <ProfileForm
        initialValues={DEFAULT_PROFILE}
        submitLabel="Save changes"
        requireChanges
        onSave={jest.fn()}
      />,
    );

    expect(screen.getByRole('button', { name: 'Save changes' })).toBeDisabled();
    await user.type(screen.getByLabelText('Age'), '6'); // 25 -> 256 is a change (invalid, but dirty)
    expect(screen.getByRole('button', { name: 'Save changes' })).toBeEnabled();
  });
});
