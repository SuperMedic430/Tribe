import {
  AssetField,
  MediaType,
  PermissionStatus,
  Query,
  getPermissionsAsync,
  requestPermissionsAsync,
} from 'expo-media-library';
import { useEffect, useState } from 'react';
import { Platform } from 'react-native';

// La vignette du bouton « bibliothèque » de la caméra : la dernière photo ou vidéo de la pellicule,
// comme sur Instagram. Sans accès aux photos (refusé, ou sur le web), on garde l'icône.

/** Demande l'accès une seule fois, puis renvoie l'adresse de la dernière photo ou vidéo, ou null. */
export async function loadLastPhoto(): Promise<string | null> {
  if (Platform.OS === 'web') return null;
  let permission = await getPermissionsAsync(false, ['photo', 'video']);
  if (permission.status === PermissionStatus.UNDETERMINED && permission.canAskAgain) {
    permission = await requestPermissionsAsync(false, ['photo', 'video']);
  }
  if (!permission.granted) return null;
  const [asset] = await new Query()
    .within(AssetField.MEDIA_TYPE, [MediaType.IMAGE, MediaType.VIDEO])
    .orderBy({ key: AssetField.CREATION_TIME, ascending: false })
    .limit(1)
    .exe();
  return asset ? asset.getUri() : null;
}

/** La dernière photo de la pellicule, chargée à l'ouverture de la caméra. Null tant qu'il n'y en a pas. */
export function useLastPhoto(): string | null {
  const [uri, setUri] = useState<string | null>(null);
  useEffect(() => {
    let alive = true;
    loadLastPhoto()
      .then((found) => {
        if (alive) setUri(found);
      })
      // Une pellicule illisible n'empêche pas de prendre une photo : on garde l'icône.
      .catch(() => undefined);
    return () => {
      alive = false;
    };
  }, []);
  return uri;
}
