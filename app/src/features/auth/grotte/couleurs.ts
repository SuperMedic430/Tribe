import { pigments, themes } from '@/theme';

/**
 * Les écrans de connexion se passent dans la grotte : toujours de nuit, quel que soit le thème
 * du téléphone. On prend donc les couleurs du thème sombre du kit, sans passer par useTheme.
 */
export const grotte = {
  ...themes.dark.colors,
  kaolin: pigments.kaolin,
  braise: pigments.braise,
  ocreJauneVif: pigments.ocreJauneVif,
  peinture: '#B06A44',
  fond: '#14110F',
} as const;
