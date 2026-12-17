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

/**
 * Fait choisir l'image de fond du profil (format large), puis la réduit à 1200 px en JPEG,
 * sans ses métadonnées.
 */
export async function pickCover(): Promise<PickedAvatar | null> {
  const permission = await ImagePicker.requestMediaLibraryPermissionsAsync();
  if (!permission.granted) throw new PhotoPermissionError();

  const result = await ImagePicker.launchImageLibraryAsync({
    mediaTypes: ['images'],
    allowsEditing: true,
    aspect: [2, 1],
    quality: 1,
    exif: false,
  });
  const asset = result.canceled ? undefined : result.assets[0];
  if (!asset) return null;

  const resized = await manipulateAsync(asset.uri, [{ resize: { width: COVER_WIDTH } }], {
    compress: 0.8,
    format: SaveFormat.JPEG,
  });
  const response = await fetch(resized.uri);
  return { uri: resized.uri, data: await response.arrayBuffer() };
}
