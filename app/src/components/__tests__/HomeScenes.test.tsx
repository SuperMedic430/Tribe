import { act, render, screen } from '@testing-library/react-native';

import { HomeScenes, SCENE_MS, SCENES } from '../HomeScenes';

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

describe('HomeScenes', () => {
  it('enchaîne oiseaux, pêcheur, feu, mains, ciel et nuit, puis recommence', async () => {
    await render(<HomeScenes width={270} height={52} />);
    expect(SCENES).toEqual(['oiseaux', 'pecheur', 'feu', 'mains', 'ciel', 'nuit']);
    for (const name of [...SCENES, 'oiseaux']) {
      expect(screen.getByTestId(`scene-${name}`, { includeHiddenElements: true })).toBeTruthy();
      await act(async () => {
        jest.advanceTimersByTime(SCENE_MS);
      });
    }
  });

  it('garde une seule scène immobile quand on réduit les animations', async () => {
    mockReduceMotion = true;
    await render(<HomeScenes width={270} height={52} />);
    await act(async () => {
      jest.advanceTimersByTime(SCENE_MS * 3);
    });
    expect(screen.getByTestId('scene-ciel', { includeHiddenElements: true })).toBeTruthy();
  });

  it('ne passe pas à la scène suivante quand l’accueil n’est pas à l’écran', async () => {
    mockFocused = false;
    await render(<HomeScenes width={270} height={52} />);
    await act(async () => {
      jest.advanceTimersByTime(SCENE_MS * 2);
    });
    expect(screen.getByTestId('scene-oiseaux', { includeHiddenElements: true })).toBeTruthy();
  });
});
