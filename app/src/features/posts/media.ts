import { ImageManipulator, SaveFormat } from 'expo-image-manipulator';
import * as ImagePicker from 'expo-image-picker';

import { fitWithin, MAX_IMAGE_EDGE, MAX_VIDEO_SECONDS, photoFrameCrop, type DraftMedia } from './rules';

export type MediaSource = 'camera' | 'library';

/** L'accès à l'appareil photo ou aux photos a été refusé. */
export class MediaPermissionError extends Error {
  constructor(readonly source: MediaSource) {
    super(`${source}_permission_denied`);
    this.name = 'MediaPermissionError';
  }
}

async function allow(source: MediaSource): Promise<void> {
  const permission =
    source === 'camera'
      ? await ImagePicker.requestCameraPermissionsAsync()
      : await ImagePicker.requestMediaLibraryPermissionsAsync();
  if (!permission.granted) throw new MediaPermissionError(source);
}

/**
 * Réduit une photo à 2048 px au plus et la ré-encode en JPEG.
 * Ré-encoder retire aussi les métadonnées (lieu, appareil, date) : la position GPS
 * d'une photo ne quitte jamais le téléphone.
 *
 * L'orientation : la photo est d'abord rendue « à l'endroit » (la rotation notée par l'appareil est
 * appliquée aux pixels), et c'est sur cette image qu'on mesure largeur et hauteur. On ne se fie pas aux
 * dimensions annoncées par le sélecteur, qui peuvent être celles du capteur, donc couchées.
 */
export async function preparePhoto(
  uri: string,
  { frame = false }: { frame?: boolean } = {},
): Promise<Omit<DraftMedia, 'slot'>> {
  let image = await ImageManipulator.manipulate(uri).renderAsync();
  // Photo prise dans l'app : cadre 3:4 debout ou 4:3 couchée, comme l'aperçu.
  const crop = frame ? photoFrameCrop(image.width, image.height) : null;
  if (crop) image = await ImageManipulator.manipulate(image).crop(crop).renderAsync();
  const target = fitWithin(image.width, image.height, MAX_IMAGE_EDGE);
  if (target.width !== image.width || target.height !== image.height) {
    image = await ImageManipulator.manipulate(image).resize(target).renderAsync();
  }
  const saved = await image.saveAsync({ compress: 0.82, format: SaveFormat.JPEG });
  return {
    kind: 'image',
    uri: saved.uri,
    width: saved.width,
    height: saved.height,
    mimeType: 'image/jpeg',
  };
}

/** Fait prendre une photo, ou en choisir jusqu'à `limit` dans la galerie. */
export async function pickPhotos(source: MediaSource, limit: number): Promise<Omit<DraftMedia, 'slot'>[]> {
  if (limit <= 0) return [];
  await allow(source);
  const result =
    source === 'camera'
      ? await ImagePicker.launchCameraAsync({ mediaTypes: ['images'], quality: 1, exif: false })
      : await ImagePicker.launchImageLibraryAsync({
          mediaTypes: ['images'],
          allowsMultipleSelection: true,
          selectionLimit: limit,
          orderedSelection: true,
          quality: 1,
          exif: false,
        });
  if (result.canceled) return [];
  // Sur Android, la limite de sélection n'est pas toujours respectée : on coupe ici.
  return Promise.all(result.assets.slice(0, limit).map((asset) => preparePhoto(asset.uri)));
}

/** Fait filmer ou choisir une vidéo. La durée est vérifiée ensuite par les règles de publication. */
export async function pickVideo(source: MediaSource): Promise<Omit<DraftMedia, 'slot'> | null> {
  await allow(source);
  const options: ImagePicker.ImagePickerOptions = {
    mediaTypes: ['videos'],
    videoMaxDuration: MAX_VIDEO_SECONDS,
    // Sur iPhone, permet de raccourcir une vidéo trop longue avant de la choisir.
    allowsEditing: source === 'library',
    videoExportPreset: ImagePicker.VideoExportPreset.H264_1280x720,
    videoQuality: ImagePicker.UIImagePickerControllerQualityType.IFrame1280x720,
    exif: false,
  };
  const result =
    source === 'camera'
      ? await ImagePicker.launchCameraAsync(options)
      : await ImagePicker.launchImageLibraryAsync(options);
  const asset = result.canceled ? undefined : result.assets[0];
  if (!asset) return null;
  return {
    kind: 'video',
    uri: asset.uri,
    width: asset.width || null,
    height: asset.height || null,
    // Le téléphone donne la durée en millisecondes.
    durationSeconds: Math.round(((asset.duration ?? 0) / 1000) * 100) / 100,
    mimeType: asset.mimeType ?? null,
    fileSize: asset.fileSize ?? null,
  };
}
