import { act, render, screen } from '@testing-library/react-native';

import { SCENE_MS } from '../HomeScenes';
import { NOTIFICATION_SCENES, NotificationScenes } from '../NotificationScenes';

let mockFocused = true;
let mockReduceMotion = false;
jest.mock('expo-router', () => ({ useIsFocused: () => mockFocused }));
// Reanimated ne tourne pas dans Jest : des animations qui ne bougent pas suffisent ici.
jest.mock('react-native-reanimated', () => {
  const { View } = jest.requireActual('react-native');
  const same = (value: unknown) => value;
  const easing = () => same;
  return {
    __esModule: true,
    default: { View },
    Easing: { linear: same, quad: same, sin: same, inOut: easing, out: easing },
    cancelAnimation: () => undefined,
    interpolate: () => 0,
    useAnimatedStyle: () => ({}),
    useReducedMotion: () => mockReduceMotion,
    useSharedValue: (value: unknown) => ({ value }),
    withDelay: (_delay: number, value: unknown) => value,
    withRepeat: same,
    withSequence: (...values: unknown[]) => values[values.length - 1],
    withTiming: same,
  };
});

beforeEach(() => {
  jest.useFakeTimers();
  mockFocused = true;
  mockReduceMotion = false;
});

afterEach(() => {
  jest.useRealTimers();
});

describe('NotificationScenes', () => {
  it('enchaîne cœurs, câlin, parole et arrivée, puis recommence', async () => {
    await render(<NotificationScenes width={220} height={48} />);
    expect(NOTIFICATION_SCENES).toEqual(['coeurs', 'calin', 'parole', 'arrivee']);
    for (const name of [...NOTIFICATION_SCENES, 'coeurs']) {
      expect(screen.getByTestId(`scene-${name}`, { includeHiddenElements: true })).toBeTruthy();
      await act(async () => {
        jest.advanceTimersByTime(SCENE_MS);
      });
    }
  });

  it('garde les cœurs immobiles quand on réduit les animations', async () => {
    mockReduceMotion = true;
    await render(<NotificationScenes width={220} height={48} />);
    await act(async () => {
      jest.advanceTimersByTime(SCENE_MS * 3);
    });
    expect(screen.getByTestId('scene-coeurs', { includeHiddenElements: true })).toBeTruthy();
  });

  it('ne change pas de scène quand l’onglet n’est pas à l’écran', async () => {
    mockFocused = false;
    await render(<NotificationScenes width={220} height={48} />);
    await act(async () => {
      jest.advanceTimersByTime(SCENE_MS * 2);
    });
    expect(screen.getByTestId('scene-coeurs', { includeHiddenElements: true })).toBeTruthy();
  });
});
