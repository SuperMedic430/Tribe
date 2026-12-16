import { fireEvent, render, screen } from '@testing-library/react-native';

import { fr } from '@/i18n/fr';

import { CrashScreen } from '../CrashScreen';

describe('CrashScreen', () => {
  it('explique le problème en français et propose de réessayer', async () => {
    const onRetry = jest.fn();
    await render(<CrashScreen onRetry={onRetry} />);
    expect(screen.getByText(fr.crash.title)).toBeTruthy();
    await fireEvent.press(screen.getByRole('button', { name: fr.crash.retry }));
    expect(onRetry).toHaveBeenCalledTimes(1);
  });
});
