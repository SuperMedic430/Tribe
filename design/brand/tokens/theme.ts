// Thème Tribe pour l'app React Native (Expo).
// Généré à partir de design/brand/tokens/tokens.json : garder les deux fichiers alignés.
//
// Polices (Expo) :
//   npx expo install @expo-google-fonts/caveat-brush @expo-google-fonts/bricolage-grotesque @expo-google-fonts/inter expo-font
//   puis useFonts({ CaveatBrush_400Regular, BricolageGrotesque_700Bold, BricolageGrotesque_800ExtraBold,
//                   Inter_400Regular, Inter_500Medium, Inter_600SemiBold })

export const pigments = {
  ocreRouge: '#A0452E',
  ocreJaune: '#C8963E',
  terreDeSienne: '#8A5A3C',
  charbon: '#2B2522',
  calcaire: '#E4D6BE',
  pierre: '#EDE3D1',
  kaolin: '#F4EEE3',
  braise: '#E07A4A',
  ocreJauneVif: '#E8B05C',
  nuit: '#1F1A17',
} as const;

const light = {
  background: '#F7F2E9',
  surface: '#F4EEE3',
  surfaceSunken: '#EDE3D1',
  border: '#D8CBB4',
  text: '#2B2522',
  textMuted: '#5A4A3E',
  accent: '#A0452E',
  onAccent: '#FFF8EE',
  highlight: '#C8963E',
};

const dark: typeof light = {
  background: '#1F1A17',
  surface: '#2B2522',
  surfaceSunken: '#241F1C',
  border: '#4A3F37',
  text: '#F1E8DA',
  textMuted: '#B8A794',
  accent: '#E07A4A',
  onAccent: '#1F1A17',
  highlight: '#E8B05C',
};

export const fonts = {
  display: 'CaveatBrush_400Regular', // titres expressifs, écrans vides, accueil : avec parcimonie
  heading: 'BricolageGrotesque_700Bold',
  headingHeavy: 'BricolageGrotesque_800ExtraBold',
  body: 'Inter_400Regular',
  bodyMedium: 'Inter_500Medium',
  bodySemibold: 'Inter_600SemiBold',
} as const;

export const fontSize = { xs: 12, sm: 14, md: 16, lg: 18, xl: 22, '2xl': 28, '3xl': 36, display: 44 } as const;
export const space = { 1: 4, 2: 8, 3: 12, 4: 16, 5: 20, 6: 24, 8: 32, 10: 40, 12: 48 } as const;
export const radius = { sm: 8, md: 12, lg: 20, pill: 999 } as const;
export const touchTarget = 44;

export const themes = { light, dark };
export type ThemeColors = typeof light;
