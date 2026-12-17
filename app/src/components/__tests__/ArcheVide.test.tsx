import { act, render, screen } from '@testing-library/react-native';

import { ArcheVide, decorArche } from '../ArcheVide';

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

describe('ArcheVide', () => {
  it('peint le décor de la grotte sur toute la page', async () => {
    await render(<ArcheVide width={390} height={760} />);
    expect(screen.getByTestId('arche-vide', { includeHiddenElements: true })).toBeTruthy();
  });

  it('ne dessine rien tant que la taille est inconnue', async () => {
    await render(<ArcheVide width={0} height={0} />);
    expect(screen.queryByTestId('arche-vide', { includeHiddenElements: true })).toBeNull();
  });

  it('reste immobile quand on réduit les animations', async () => {
    mockReduceMotion = true;
    await render(<ArcheVide width={340} height={150} variant="bandeau" />);
    await act(async () => {
      jest.advanceTimersByTime(5000);
    });
    expect(screen.getByTestId('arche-vide', { includeHiddenElements: true })).toBeTruthy();
  });

  it('place le feu dans l’ouverture de l’arche, sur l’écran', () => {
    for (const [w, h, duo] of [
      [390, 760, false],
      [466, 594, true],
    ] as const) {
      const { foyer } = decorArche(w, h, 'page', duo);
      expect(foyer.x).toBeGreaterThan(w * 0.4);
      expect(foyer.x).toBeLessThan(w * 0.9);
      expect(foyer.y).toBeGreaterThan(h * 0.5);
      expect(foyer.y).toBeLessThan(h);
    }
  });
});
