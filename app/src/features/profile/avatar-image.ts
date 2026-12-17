import { manipulateAsync, SaveFormat } from 'expo-image-manipulator';
import * as ImagePicker from 'expo-image-picker';

export const AVATAR_SIZE = 512;

export type PickedAvatar = { uri: string; data: ArrayBuffer };

export class PhotoPermissionError extends Error {
  constructor() {
    super('photo_permission_denied');
    this.name = 'PhotoPermissionError';
  }
}

/**
 * Fait choisir une photo carrée, puis la réduit à 512 px en JPEG.
 * Ré-encoder l'image retire aussi ses métadonnées (lieu, appareil, date) : la position GPS
 * d'une photo ne quitte jamais le téléphone.
 */
export async function pickAvatar(): Promise<PickedAvatar | null> {
  const permission = await ImagePicker.requestMediaLibraryPermissionsAsync();
  if (!permission.granted) throw new PhotoPermissionError();

  const result = await ImagePicker.launchImageLibraryAsync({
    mediaTypes: ['images'],
    allowsEditing: true,
    aspect: [1, 1],
    quality: 1,
    exif: false,
  });
  const asset = result.canceled ? undefined : result.assets[0];
  if (!asset) return null;

  const resized = await manipulateAsync(
    asset.uri,
    [{ resize: { width: AVATAR_SIZE, height: AVATAR_SIZE } }],
    {
      compress: 0.8,
      format: SaveFormat.JPEG,
    },
  );
  const response = await fetch(resized.uri);
  return { uri: resized.uri, data: await response.arrayBuffer() };
}

export const COVER_WIDTH = 1200;

/** Une photo choisie pour l'image de fond, pas encore recadrée. */
export type CoverSource = { uri: string; width: number; height: number };

/**
 * Fait choisir la photo de l'image de fond, sans la recadrer : la personne choisit ensuite
 * elle-même le cadre, avec l'aperçu de son profil (le recadrage d'iOS n'offre que le carré).
 */
export async function pickCoverSource(): Promise<CoverSource | null> {
  const permission = await ImagePicker.requestMediaLibraryPermissionsAsync();
  if (!permission.granted) throw new PhotoPermissionError();

  const result = await ImagePicker.launchImageLibraryAsync({
    mediaTypes: ['images'],
    allowsEditing: false,
    quality: 1,
    exif: false,
  });
  const asset = result.canceled ? undefined : result.assets[0];
  if (!asset || !asset.width || !asset.height) return null;
  return { uri: asset.uri, width: asset.width, height: asset.height };
}

/** Découpe le cadre choisi, le réduit à 1200 px de large et l'enregistre en JPEG, sans métadonnées. */
export async function cropCover(
  source: CoverSource,
  rect: { originX: number; originY: number; width: number; height: number },
): Promise<PickedAvatar> {
  const width = Math.min(COVER_WIDTH, rect.width);
  const cropped = await manipulateAsync(source.uri, [{ crop: rect }, { resize: { width } }], {
    compress: 0.8,
    format: SaveFormat.JPEG,
  });
  const response = await fetch(cropped.uri);
  return { uri: cropped.uri, data: await response.arrayBuffer() };
}
