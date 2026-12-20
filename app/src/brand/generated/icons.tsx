// FICHIER GÉNÉRÉ par scripts/sync-brand.mjs à partir de design/brand/. Ne pas modifier à la main.
// Pour changer une valeur : modifier design/brand/, puis lancer « npm run brand ».

import Svg, { Circle, Ellipse, G, Path, Rect } from 'react-native-svg';

export type IconProps = {
  /** Taille en points (largeur = hauteur). */
  size?: number;
  /** Couleur du trait. L'accent ocre de l'icône ne change pas. */
  color: string;
  /** Texte lu par le lecteur d'écran. Sans lui, l'icône est décorative. */
  label?: string;
};

function a11y(label: string | undefined) {
  return label
    ? ({ accessible: true, accessibilityRole: 'image', accessibilityLabel: label } as const)
    : ({ accessible: false, importantForAccessibility: 'no' } as const);
}

export function AccueilIcon({ size = 24, color, label }: IconProps) {
  const accessibility = a11y(label);
  return (
    <Svg viewBox="0 0 64 64" fill="none" width={size} height={size} {...accessibility}><Path d="M5 54 C9 30 19 12 32 10 C45 12 55 30 59 54" stroke={color} strokeWidth="5.5" strokeLinecap="round" strokeLinejoin="round" fill="none" /><Path d="M19 54 C21 40 25 31 32 29 C39 31 43 40 45 54" stroke={color} strokeWidth="5.5" strokeLinecap="round" strokeLinejoin="round" fill="none" /><Path d="M32 40 C36 44 37 48 35 51 C34 53 30 53 29 51 C27 48 28 44 32 40 Z" fill="#A0452E" /><Path d="M3 55 L61 55" stroke={color} strokeWidth="5.5" strokeLinecap="round" strokeLinejoin="round" fill="none" /></Svg>
  );
}

export function BibliothequeIcon({ size = 24, color, label }: IconProps) {
  const accessibility = a11y(label);
  return (
    <Svg viewBox="0 0 64 64" fill="none" width={size} height={size} {...accessibility}><Path d="M14 10 L50 10 C54 10 56 12 56 16 L56 48 C56 52 54 54 50 54 L14 54 C10 54 8 52 8 48 L8 16 C8 12 10 10 14 10 Z" stroke={color} strokeWidth="5.5" strokeLinecap="round" strokeLinejoin="round" fill="none" /><Circle cx="22" cy="24" r="5" fill={color} /><Path d="M10 50 L27 34 L38 44 L45 38 L55 47" stroke={color} strokeWidth="5.5" strokeLinecap="round" strokeLinejoin="round" fill="none" /></Svg>
  );
}

export function CameraIcon({ size = 24, color, label }: IconProps) {
  const accessibility = a11y(label);
  return (
    <Svg viewBox="0 0 64 64" fill="none" width={size} height={size} {...accessibility}><Path d="M8 23 L8 49 C8 51 9 52 11 52 L53 52 C55 52 56 51 56 49 L56 23 C56 21 55 20 53 20 L44 20 L40 13 L24 13 L20 20 L11 20 C9 20 8 21 8 23 Z" stroke={color} strokeWidth="5.5" strokeLinecap="round" strokeLinejoin="round" fill="none" /><Circle cx="32" cy="36" r="9" stroke={color} strokeWidth="5.5" fill="none" /></Svg>
  );
}

export function ChercherIcon({ size = 24, color, label }: IconProps) {
  const accessibility = a11y(label);
  return (
    <Svg viewBox="0 0 64 64" fill="none" width={size} height={size} {...accessibility}><Circle cx="28" cy="28" r="15" fill="none" stroke={color} strokeWidth="5.5" /><Path d="M39 39 L52 52" stroke={color} strokeWidth="5.5" strokeLinecap="round" strokeLinejoin="round" fill="none" /><Circle cx="28" cy="28" r="4" fill="#A0452E" /></Svg>
  );
}

export function CommenterIcon({ size = 24, color, label }: IconProps) {
  const accessibility = a11y(label);
  return (
    <Svg viewBox="0 0 64 64" fill="none" width={size} height={size} {...accessibility}><Path d="M51.3 25.6 A21 21 0 0 1 22.1 50 L11 55 L11.3 38.2 A21 21 0 0 1 36.4 10.7" stroke={color} strokeWidth="5.5" strokeLinecap="round" strokeLinejoin="round" fill="none" /><Circle cx="46.5" cy="15.5" r="6" fill="#A0452E" /></Svg>
  );
}

export function CreerIcon({ size = 24, color, label }: IconProps) {
  const accessibility = a11y(label);
  return (
    <Svg viewBox="0 0 64 64" fill="none" width={size} height={size} {...accessibility}><Path d="M33 10 C31 24 34 40 31 54 M10 33 C24 30 40 34 54 31" stroke={color} strokeWidth="7" strokeLinecap="round" strokeLinejoin="round" fill="none" /></Svg>
  );
}

export function DecouverteIcon({ size = 24, color, label }: IconProps) {
  const accessibility = a11y(label);
  return (
    <Svg viewBox="0 0 64 64" fill="none" width={size} height={size} {...accessibility}><Circle cx="32" cy="32" r="23" stroke={color} strokeWidth="5.5" fill="none" /><Path d="M32 15 L39 32 L32 49 L25 32 Z" stroke={color} strokeWidth="4.5" strokeLinecap="round" strokeLinejoin="round" fill="none" /><Path d="M32 15 L39 32 L25 32 Z" fill="#A0452E" /></Svg>
  );
}

export function EcrireIcon({ size = 24, color, label }: IconProps) {
  const accessibility = a11y(label);
  return (
    <Svg viewBox="0 0 64 64" fill="none" width={size} height={size} {...accessibility}><Path d="M12 52 L15 40 L43 12 C45 10 47 10 49 12 L52 15 C54 17 54 19 52 21 L24 49 Z" stroke={color} strokeWidth="5.5" strokeLinecap="round" strokeLinejoin="round" fill="none" /><Path d="M37 18 L46 27 M15 40 L24 49" stroke={color} strokeWidth="5.5" strokeLinecap="round" strokeLinejoin="round" fill="none" /></Svg>
  );
}

export function InviterIcon({ size = 24, color, label }: IconProps) {
  const accessibility = a11y(label);
  return (
    <Svg viewBox="0 0 64 64" fill="none" width={size} height={size} {...accessibility}><Circle cx="28" cy="36" r="22" stroke={color} strokeWidth="4.5" fill="none" /><G transform="translate(28 40) scale(0.95)"><Circle cx="0" cy="-17" r="4.5" fill="#A0452E" /><Path d="M-11 -6 C-4 -8 4 -8 11 -6 M0 -6 L0 13" stroke={color} strokeWidth="4.3" strokeLinecap="round" strokeLinejoin="round" fill="none" /></G><Circle cx="50" cy="14" r="11" fill="#A0452E" /><Path d="M50 8.5 L50 19.5 M44.5 14 L55.5 14" stroke="#FFF8EE" strokeWidth="4" strokeLinecap="round" fill="none" /></Svg>
  );
}

export function JaimePleinIcon({ size = 24, color, label }: IconProps) {
  const accessibility = a11y(label);
  return (
    <Svg viewBox="0 0 64 64" fill="none" width={size} height={size} {...accessibility}><Path d="M32 53 C32 53 9 41 7 26 C5 14 22 7 32 20 C42 7 59 14 57 26 C55 41 32 53 32 53 Z" fill="#A0452E" stroke="#A0452E" strokeWidth="5.5" strokeLinejoin="round" /></Svg>
  );
}

export function JaimeIcon({ size = 24, color, label }: IconProps) {
  const accessibility = a11y(label);
  return (
    <Svg viewBox="0 0 64 64" fill="none" width={size} height={size} {...accessibility}><Path d="M32 53 C32 53 9 41 7 26 C5 14 22 7 32 20 C42 7 59 14 57 26 C55 41 32 53 32 53 Z" stroke={color} strokeWidth="5.5" strokeLinecap="round" strokeLinejoin="round" fill="none" /></Svg>
  );
}

export function MoiIcon({ size = 24, color, label }: IconProps) {
  const accessibility = a11y(label);
  return (
    <Svg viewBox="0 0 64 64" fill="none" width={size} height={size} {...accessibility}><Circle cx="32" cy="22" r="10" fill="#A0452E" /><Path d="M12 54 C13 42 21 35 32 35 C43 35 51 42 52 54" stroke={color} strokeWidth="5.5" strokeLinecap="round" fill="none" /></Svg>
  );
}

export function PhotoIcon({ size = 24, color, label }: IconProps) {
  const accessibility = a11y(label);
  return (
    <Svg viewBox="0 0 64 64" fill="none" width={size} height={size} {...accessibility}><Path d="M10 18 L54 18 L54 50 L10 50 Z" stroke={color} strokeWidth="5.5" strokeLinecap="round" strokeLinejoin="round" fill="none" /><Circle cx="32" cy="34" r="8" fill="#C8963E" /><Path d="M22 11 L42 11" stroke={color} strokeWidth="5.5" strokeLinecap="round" strokeLinejoin="round" fill="none" /></Svg>
  );
}

export function ReglagesIcon({ size = 24, color, label }: IconProps) {
  const accessibility = a11y(label);
  return (
    <Svg viewBox="0 0 64 64" fill="none" width={size} height={size} {...accessibility}><Path d="M25.3 14.8 L27.1 7.5 L36.9 7.5 L38.7 14.8 L39.4 15.1 L45.4 11.9 L52.1 18.6 L48.9 24.6 L49.2 25.3 L56.9 27.0 L56.9 37.0 L49.2 38.7 L48.9 39.4 L52.5 45.7 L45.7 52.5 L39.4 48.9 L38.7 49.2 L36.9 56.5 L27.1 56.5 L25.3 49.2 L24.6 48.9 L18.4 52.3 L11.7 45.6 L15.1 39.4 L14.8 38.7 L7.2 36.9 L7.2 27.1 L14.8 25.3 L15.1 24.6 L11.5 18.3 L18.3 11.5 L24.6 15.1 Z" stroke={color} strokeWidth="5" strokeLinecap="round" strokeLinejoin="round" fill="none" /><Circle cx="32" cy="32" r="7" fill="#A0452E" /></Svg>
  );
}

export function RetirerIcon({ size = 24, color, label }: IconProps) {
  const accessibility = a11y(label);
  return (
    <Svg viewBox="0 0 64 64" fill="none" width={size} height={size} {...accessibility}><G transform="translate(24 42) scale(1.35)"><Circle cx="0" cy="-17" r="4.5" fill="#A0452E" /><Path d="M-11 -6 C-4 -8 4 -8 11 -6 M0 -6 L0 13" stroke={color} strokeWidth="4.07" strokeLinecap="round" strokeLinejoin="round" fill="none" /></G><Path d="M38 26 L56 26" stroke="#A0452E" strokeWidth="5.5" strokeLinecap="round" strokeLinejoin="round" fill="none" /></Svg>
  );
}

export function RetourIcon({ size = 24, color, label }: IconProps) {
  const accessibility = a11y(label);
  return (
    <Svg viewBox="0 0 64 64" fill="none" width={size} height={size} {...accessibility}><Path d="M38 14 L20 32 L38 50" stroke={color} strokeWidth="5.5" strokeLinecap="round" strokeLinejoin="round" fill="none" /></Svg>
  );
}

export function SanteIcon({ size = 24, color, label }: IconProps) {
  const accessibility = a11y(label);
  return (
    <Svg viewBox="0 0 64 64" fill="none" width={size} height={size} {...accessibility}><Path d="M32 22 C26 10 8 14 12 30 C15 40 32 52 32 52 C32 52 49 40 52 30 C56 14 38 10 32 22 Z" stroke={color} strokeWidth="5.5" strokeLinecap="round" strokeLinejoin="round" fill="none" /><Path d="M32 30 C29 24 20 26 22 34 C24 40 32 46 32 46 Z" fill="#A0452E" /></Svg>
  );
}

export function SignalerIcon({ size = 24, color, label }: IconProps) {
  const accessibility = a11y(label);
  return (
    <Svg viewBox="0 0 64 64" fill="none" width={size} height={size} {...accessibility}><Path d="M18 56 L18 10" stroke={color} strokeWidth="5.5" strokeLinecap="round" strokeLinejoin="round" fill="none" /><Path d="M20 12 C30 8 38 18 48 12 L48 32 C38 38 30 28 20 32 Z" fill="#A0452E" /></Svg>
  );
}

export function TexteIcon({ size = 24, color, label }: IconProps) {
  const accessibility = a11y(label);
  return (
    <Svg viewBox="0 0 64 64" fill="none" width={size} height={size} {...accessibility}><Path d="M9 16 L41 16 M9 27 L35 27 M9 38 L27 38" stroke={color} strokeWidth="5.5" strokeLinecap="round" strokeLinejoin="round" fill="none" /><Path d="M33 54 L53 30" stroke={color} strokeWidth="5.5" strokeLinecap="round" strokeLinejoin="round" fill="none" /><Path d="M53 30 L57 25" stroke="#A0452E" strokeWidth="6" strokeLinecap="round" strokeLinejoin="round" fill="none" /></Svg>
  );
}

export function TribuIcon({ size = 24, color, label }: IconProps) {
  const accessibility = a11y(label);
  return (
    <Svg viewBox="0 0 64 64" fill="none" width={size} height={size} {...accessibility}><G transform="translate(11 46) scale(0.9)"><Circle cx="0" cy="-17" r="4.5" fill="#C8963E" /><Path d="M-11 -6 C-4 -8 4 -8 11 -6 M0 -6 L0 13" stroke={color} strokeWidth="6.11" strokeLinecap="round" strokeLinejoin="round" fill="none" /></G><G transform="translate(32 44) scale(1.1)"><Circle cx="0" cy="-17" r="4.5" fill="#A0452E" /><Path d="M-11 -6 C-4 -8 4 -8 11 -6 M0 -6 L0 13" stroke={color} strokeWidth="5.0" strokeLinecap="round" strokeLinejoin="round" fill="none" /></G><G transform="translate(53 46) scale(0.9)"><Circle cx="0" cy="-17" r="4.5" fill="#A0452E" /><Path d="M-11 -6 C-4 -8 4 -8 11 -6 M0 -6 L0 13" stroke={color} strokeWidth="6.11" strokeLinecap="round" strokeLinejoin="round" fill="none" /></G></Svg>
  );
}

export function VideoIcon({ size = 24, color, label }: IconProps) {
  const accessibility = a11y(label);
  return (
    <Svg viewBox="0 0 64 64" fill="none" width={size} height={size} {...accessibility}><Path d="M7 19 C18 18 30 18 42 19 L42 47 C30 48 18 48 7 47 Z" stroke={color} strokeWidth="5.5" strokeLinecap="round" strokeLinejoin="round" fill="none" /><Path d="M42 29 L57 21 L57 45 L42 37" stroke={color} strokeWidth="5.5" strokeLinecap="round" strokeLinejoin="round" fill="none" /><Circle cx="16" cy="27" r="3.5" fill="#A0452E" /></Svg>
  );
}

export const icons = {
  accueil: AccueilIcon,
  bibliotheque: BibliothequeIcon,
  camera: CameraIcon,
  chercher: ChercherIcon,
  commenter: CommenterIcon,
  creer: CreerIcon,
  decouverte: DecouverteIcon,
  ecrire: EcrireIcon,
  inviter: InviterIcon,
  jaimePlein: JaimePleinIcon,
  jaime: JaimeIcon,
  moi: MoiIcon,
  photo: PhotoIcon,
  reglages: ReglagesIcon,
  retirer: RetirerIcon,
  retour: RetourIcon,
  sante: SanteIcon,
  signaler: SignalerIcon,
  texte: TexteIcon,
  tribu: TribuIcon,
  video: VideoIcon,
} as const;

export type IconName = keyof typeof icons;
