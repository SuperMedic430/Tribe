import { fireEvent, render, screen } from '@testing-library/react-native';
import type { BottomTabBarProps } from 'expo-router/js-tabs';

import { fr } from '@/i18n/fr';

import { TAB_ITEMS, TabBar } from '../TabBar';

let mockUnread = 0;
jest.mock('@/features/notifications/hooks', () => ({ useUnreadCount: () => mockUnread }));
jest.mock('expo-haptics', () => ({ selectionAsync: jest.fn(() => Promise.resolve()) }));

function setup(activeIndex = 0) {
  const routes = TAB_ITEMS.map((item) => ({ key: `${item.route}-key`, name: item.route, params: undefined }));
  const navigation = {
    emit: jest.fn(() => ({ defaultPrevented: false })),
    navigate: jest.fn(),
  };
  const insets = { top: 0, bottom: 0, left: 0, right: 0 };
  const onCreate = jest.fn();
  const props = {
    state: { index: activeIndex, routes },
    emitter: { emit: navigation.emit },
    navigateToTab: navigation.navigate,
    insets,
  } as unknown as BottomTabBarProps;
  return { navigation, onCreate, view: render(<TabBar {...props} onCreate={onCreate} />) };
}

beforeEach(() => {
  mockUnread = 0;
});

describe('TabBar', () => {
  it('allume une pastille sur Notifications quand il y a du nouveau, sans chiffre', async () => {
    mockUnread = 3;
    await setup().view;
    expect(screen.getByTestId('unread-dot')).toBeTruthy();
    expect(
      screen.getByRole('tab', { name: `${fr.tabs.notifications}, ${fr.notifications.unreadBadge}` }),
    ).toBeTruthy();
    expect(screen.queryByText('3')).toBeNull();
  });

  it('n’affiche aucune pastille quand tout est vu', async () => {
    await setup().view;
    expect(screen.queryByTestId('unread-dot')).toBeNull();
  });

  it('montre les quatre onglets et le bouton de création, dans l’ordre', async () => {
    await setup().view;
    const labels = screen.getAllByRole('tab').map((tab) => tab.props.accessibilityLabel as string);
    expect(labels).toEqual([fr.tabs.home, fr.tabs.discover, fr.tabs.notifications, fr.tabs.profile]);
    expect(screen.getByRole('button', { name: fr.create.title })).toBeTruthy();
  });

  it('marque l’onglet actif', async () => {
    await setup(1).view;
    expect(screen.getByRole('tab', { name: fr.tabs.discover, selected: true })).toBeTruthy();
    expect(screen.getByRole('tab', { name: fr.tabs.home, selected: false })).toBeTruthy();
  });

  it('navigue vers un autre onglet, mais pas vers celui déjà ouvert', async () => {
    const { navigation, view } = setup(0);
    await view;
    await fireEvent.press(screen.getByRole('tab', { name: fr.tabs.profile }));
    expect(navigation.navigate).toHaveBeenCalledWith('profil-key');
    navigation.navigate.mockClear();
    await fireEvent.press(screen.getByRole('tab', { name: fr.tabs.home }));
    expect(navigation.navigate).not.toHaveBeenCalled();
  });

  it('le + ouvre le menu de création sans changer d’écran', async () => {
    const { navigation, onCreate, view } = setup();
    await view;
    await fireEvent.press(screen.getByRole('button', { name: fr.create.title }));
    expect(onCreate).toHaveBeenCalledTimes(1);
    expect(navigation.navigate).not.toHaveBeenCalled();
  });
});
