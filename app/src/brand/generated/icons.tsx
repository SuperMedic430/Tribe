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
    <Svg viewBox="0 0 64 64" fill="none" width={size} height={size} {...accessibility}><Path d="M12 14 L52 14 L52 40 L28 40 L16 52 L18 40 L12 40 Z" stroke={color} strokeWidth="5.5" strokeLinecap="round" strokeLinejoin="round" fill="none" /><Path d="M20 24 L44 24 M20 32 L36 32" stroke="#A0452E" strokeWidth="4.5" strokeLinecap="round" strokeLinejoin="round" fill="none" /></Svg>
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
    <Svg viewBox="0 0 64 64" fill="none" width={size} height={size} {...accessibility}><Ellipse cx="22" cy="40" rx="7" ry="11" fill={color} transform="rotate(-10 22 40)" /><Ellipse cx="42" cy="28" rx="7" ry="11" fill={color} transform="rotate(10 42 28)" /><Circle cx="17" cy="25" r="2.6" fill="#A0452E" /><Circle cx="22" cy="24" r="2.6" fill="#A0452E" /><Circle cx="27" cy="25" r="2.6" fill="#A0452E" /><Circle cx="37" cy="13" r="2.6" fill="#A0452E" /><Circle cx="42" cy="12" r="2.6" fill="#A0452E" /><Circle cx="47" cy="13" r="2.6" fill="#A0452E" /></Svg>
  );
}

export function EcrireIcon({ size = 24, color, label }: IconProps) {
  const accessibility = a11y(label);
  return (
    <Svg viewBox="0 0 64 64" fill="none" width={size} height={size} {...accessibility}><Path d="M7 50 L20 15 L33 50 M12 38 L28 38" stroke={color} strokeWidth="5.5" strokeLinecap="round" strokeLinejoin="round" fill="none" /><Circle cx="46" cy="41" r="8.5" stroke={color} strokeWidth="5.5" fill="none" /><Path d="M54.5 31 L54.5 50" stroke={color} strokeWidth="5.5" strokeLinecap="round" strokeLinejoin="round" fill="none" /></Svg>
  );
}

export function InviterIcon({ size = 24, color, label }: IconProps) {
  const accessibility = a11y(label);
  return (
    <Svg viewBox="0 0 64 64" fill="none" width={size} height={size} {...accessibility}><G transform="translate(24 42) scale(1.35)"><Circle cx="0" cy="-17" r="4.5" fill="#A0452E" /><Path d="M-11 -6 C-4 -8 4 -8 11 -6 M0 -6 L0 13" stroke={color} strokeWidth="4.07" strokeLinecap="round" strokeLinejoin="round" fill="none" /></G><Path d="M47 16 L47 36 M37 26 L57 26" stroke="#A0452E" strokeWidth="5.5" strokeLinecap="round" strokeLinejoin="round" fill="none" /></Svg>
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
    <Svg viewBox="0 0 64 64" fill="none" width={size} height={size} {...accessibility}><Path d="M32 8 C46 8 56 19 56 32 C56 46 45 56 32 56 C18 56 8 45 8 32 C8 18 19 8 32 8 Z" stroke={color} strokeWidth="5.5" strokeLinecap="round" strokeLinejoin="round" fill="none" /><G transform="translate(32 33) scale(0.33) translate(-50 -62)" fill="#A0452E"><Rect x="26" y="52" width="48" height="50" rx="20" /><Rect x="28" y="14" width="11" height="48" rx="5.5" transform="rotate(-6 33 60)" /><Rect x="41" y="6" width="11" height="54" rx="5.5" /><Rect x="54" y="12" width="11" height="50" rx="5.5" transform="rotate(5 59 60)" /><Rect x="64" y="28" width="10" height="38" rx="5" transform="rotate(14 69 64)" /><Rect x="24" y="52" width="11" height="38" rx="5.5" transform="rotate(-38 29 88)" /><Rect x="33" y="92" width="34" height="22" rx="8" /></G></Svg>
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
    <Svg viewBox="0 0 64 64" fill="none" width={size} height={size} {...accessibility}><Ellipse cx="32" cy="50" rx="19" ry="7" fill={color} /><Ellipse cx="32" cy="35" rx="14" ry="6" fill={color} /><Ellipse cx="32" cy="21" rx="8" ry="5" fill="#A0452E" /></Svg>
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
