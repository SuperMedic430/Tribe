import { tokens } from '@/brand/generated/tokens';

export type ColorScheme = 'light' | 'dark';
export type ThemeColors = { readonly [K in keyof typeof tokens.color.light]: string };

export type Theme = {
  scheme: ColorScheme;
  colors: ThemeColors;
};

export const themes: Record<ColorScheme, Theme> = {
  light: { scheme: 'light', colors: tokens.color.light },
  dark: { scheme: 'dark', colors: tokens.color.dark },
};

export const pigments = tokens.color.pigment;
export const fonts = tokens.font;
export const fontSize = tokens.fontSize;
export const lineHeight = tokens.lineHeight;
export const space = tokens.space;
export const radius = tokens.radius;
export const touchTarget = tokens.touchTarget;
export const iconSize = { md: tokens.icon.size, lg: tokens.icon.sizeLarge } as const;
