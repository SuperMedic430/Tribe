import { fireEvent, render, screen } from '@testing-library/react-native';

import { NotifsHead, ToutIcon, type NotifsFilter } from '../NotifsHead';

let mockReduceMotion = false;
jest.mock('expo-router', () => ({ useIsFocused: () => true }));
jest.mock('react-native-reanimated', () => ({ useReducedMotion: () => mockReduceMotion }));
jest.mock('react-native-safe-area-context', () => ({
  useSafeAreaInsets: () => ({ top: 47, bottom: 34, left: 0, right: 0 }),
}));
jest.mock('@/features/profile/hooks', () => ({ useAvatarUrl: () => ({ data: null }) }));

type Key = 'all' | 'like';
const filters: NotifsFilter<Key>[] = [
  { key: 'all', icon: ToutIcon, name: 'Tout', label: 'Tout' },
  { key: 'like', icon: ToutIcon, name: 'J’aime', count: 7, label: 'J’aime, 7' },
];

beforeEach(() => {
  jest.useFakeTimers();
  mockReduceMotion = false;
});

afterEach(() => {
  jest.useRealTimers();
});

describe('NotifsHead', () => {
  it('montre le titre, les filtres en icônes avec leur nombre, et « Tu as tout vu »', async () => {
    const onFilter = jest.fn();
    await render(
      <NotifsHead
        title="Notifications"
        filters={filters}
        active="all"
        onFilter={onFilter}
        caughtUp="Tu as tout vu"
        faces={[{ id: 'm', name: 'Marie' }]}
        thought="a pensé à toi"
      />,
    );
    expect(screen.getByRole('header', { name: 'Notifications' })).toBeTruthy();
    expect(screen.getByRole('tab', { name: 'Tout', selected: true })).toBeTruthy();
    expect(screen.getByText('7')).toBeTruthy();
    // Un téléphone : l'icône seule, sans le mot.
    expect(screen.queryByText('J’aime')).toBeNull();
    expect(screen.getByLabelText('Tu as tout vu')).toBeTruthy();
    expect(screen.getByLabelText('a pensé à toi')).toBeTruthy();
    expect(screen.getByTestId('notifs-hearts')).toBeTruthy();

    fireEvent.press(screen.getByRole('tab', { name: 'J’aime, 7' }));
    expect(onFilter).toHaveBeenCalledWith('like');
  });

  it('sans rien de nouveau ni personne, ni ligne ni filtres', async () => {
    await render(<NotifsHead title="Notifications" active="all" onFilter={() => undefined} />);
    expect(screen.queryByRole('tab')).toBeNull();
    expect(screen.queryByLabelText('Tu as tout vu')).toBeNull();
  });

  it('pas de cœurs qui montent si la personne a réduit les animations', async () => {
    mockReduceMotion = true;
    await render(<NotifsHead title="Notifications" active="all" onFilter={() => undefined} />);
    expect(screen.queryByTestId('notifs-hearts')).toBeNull();
  });
});
