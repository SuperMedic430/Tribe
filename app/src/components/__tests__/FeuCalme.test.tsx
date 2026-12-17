import { act, render, screen } from '@testing-library/react-native';

import { FeuCalme } from '../FeuCalme';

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

describe('FeuCalme', () => {
  it('dit qu’il n’y a rien de nouveau, avec la tribu autour du feu', async () => {
    await render(<FeuCalme />);
    expect(screen.getByTestId('feu-calme')).toBeTruthy();
    expect(screen.getByText('Rien de nouveau pour l’instant')).toBeTruthy();
  });

  it('reste immobile quand on réduit les animations', async () => {
    mockReduceMotion = true;
    await render(<FeuCalme compact />);
    await act(async () => {
      jest.advanceTimersByTime(5000);
    });
    expect(screen.getByText('Rien de nouveau pour l’instant')).toBeTruthy();
  });
});
