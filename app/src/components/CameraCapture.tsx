import {
  CameraView,
  useCameraPermissions,
  useMicrophonePermissions,
  type CameraOrientation,
  type CameraType,
} from 'expo-camera';
import * as Haptics from 'expo-haptics';
import { Image } from 'expo-image';
import { useEffect, useRef, useState } from 'react';
import { ActivityIndicator, Linking, Pressable, StyleSheet, useWindowDimensions, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Svg, { Path } from 'react-native-svg';

import { BibliothequeIcon, RetourIcon } from '@/brand/generated/icons';
import { useLastPhoto } from '@/features/posts/last-photo';
import { MAX_VIDEO_BYTES, MAX_VIDEO_SECONDS } from '@/features/posts/rules';
import { useStatusCorner } from '@/lib/status-corner';
import { fr } from '@/i18n/fr';
import { iconSize, pigments, radius, space, themes, touchTarget } from '@/theme';

import { Button } from './Button';
import { Text } from './Text';

export type CaptureMode = 'photo' | 'video';

export type RecordedVideo = {
  uri: string;
  durationSeconds: number;
  fileSize: number | null;
  /** Le sens de la vidéo : sert seulement à la montrer debout ou couchée (720p). */
  width: number;
  height: number;
};

type CameraCaptureProps = {
  mode: CaptureMode;
  /** Sans cette fonction, on ne peut pas passer de photo à vidéo (des photos sont déjà choisies). */
  onModeChange?: (mode: CaptureMode) => void;
  onPhoto: (uri: string) => void;
  onVideo: (video: RecordedVideo) => void;
  /** Ouvre l'album du téléphone. */
  onGallery: () => void;
  onClose: () => void;
  /** Une photo est en préparation : on ne déclenche rien d'autre. */
  busy?: boolean;
  error?: string | null;
};

// L'appareil reste sombre, quel que soit le thème : c'est l'image qui compte.
const dark = themes.dark.colors;
const SHUTTER = 78;

/** Deux flèches en cercle : passer de la caméra arrière à celle de devant. */
function FlipIcon({ size, color }: { size: number; color: string }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <Path
        d="M4 12a8 8 0 0 1 13.66-5.66L20 8.5M20 4v4.5h-4.5M20 12a8 8 0 0 1-13.66 5.66L4 15.5M4 20v-4.5h4.5"
        stroke={color}
        strokeWidth={1.9}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </Svg>
  );
}

type ZoomLens = { deviceType: string; label: string; order: number };

// Les objectifs connus, du plus large au plus serré. Le téléobjectif change d'un iPhone à l'autre
// (2×, 3×, 5×) et iOS ne dit pas lequel : il s'appelle « Télé ».
const KNOWN_LENSES: Record<string, { label: string; order: number }> = {
  AVCaptureDeviceTypeBuiltInUltraWideCamera: { label: '0,5×', order: 0 },
  AVCaptureDeviceTypeBuiltInWideAngleCamera: { label: '1×', order: 1 },
  AVCaptureDeviceTypeBuiltInTelephotoCamera: { label: fr.camera.tele, order: 2 },
};

function zoomLenses(available: readonly { deviceType: string }[]): ZoomLens[] {
  return available
    .flatMap(({ deviceType }) => {
      const known = KNOWN_LENSES[deviceType];
      return known ? [{ deviceType, ...known }] : [];
    })
    .sort((a, b) => a.order - b.order);
}

const WIDE = 'AVCaptureDeviceTypeBuiltInWideAngleCamera';

function formatSeconds(total: number): string {
  const seconds = Math.max(0, Math.floor(total));
  return `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, '0')}`;
}

/**
 * L'appareil photo plein écran, comme dans les applications qu'on connaît :
 * on tombe directement dessus, on prend la photo (ou on filme), et l'album est à portée de pouce en bas.
 */
export function CameraCapture({
  mode,
  onModeChange,
  onPhoto,
  onVideo,
  onGallery,
  onClose,
  busy = false,
  error,
}: CameraCaptureProps) {
  const insets = useSafeAreaInsets();
  // iPhone Duo : l'heure et le réseau occupent le coin en haut à droite ; les boutons restent à côté.
  const corner = useStatusCorner();
  const lastPhoto = useLastPhoto();
  const camera = useRef<CameraView>(null);
  const [permission, requestPermission] = useCameraPermissions();
  const [microphone, requestMicrophone] = useMicrophonePermissions();
  const [facing, setFacing] = useState<CameraType>('back');
  const { width: screenWidth } = useWindowDimensions();
  // Les objectifs de l'iPhone (ultra grand-angle, grand-angle, téléobjectif) : de vrais zooms optiques.
  const [lenses, setLenses] = useState<ZoomLens[]>([]);
  const [lens, setLens] = useState<string | undefined>(undefined);
  const [ready, setReady] = useState(false);
  const [mountError, setMountError] = useState(false);
  const [recording, setRecording] = useState(false);
  const [elapsed, setElapsed] = useState(0);
  const [muted, setMuted] = useState(false);
  const progress = useRef({ duration: 0, fileSize: 0 });
  // L'app reste en portrait, mais la caméra suit le téléphone : une vidéo peut être filmée couchée.
  const orientation = useRef<CameraOrientation>('portrait');

  // La première fois, iOS pose la question tout de suite : pas d'écran intermédiaire.
  useEffect(() => {
    if (permission && !permission.granted && permission.canAskAgain && permission.status === 'undetermined') {
      void requestPermission();
    }
  }, [permission, requestPermission]);

  const granted = permission?.granted === true;
  const locked = busy || recording;

  const takePhoto = async () => {
    if (!camera.current || !ready || busy) return;
    void Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(() => undefined);
    // La photo est ré-encodée ensuite (métadonnées retirées) : on la prend en pleine qualité.
    const picture = await camera.current.takePictureAsync({ quality: 1, exif: false });
    onPhoto(picture.uri);
  };

  const startRecording = async () => {
    if (!camera.current || !ready || busy) return;
    // Le son demande le micro. Refusé : on filme quand même, en silence.
    let silent = muted;
    if (!microphone?.granted) {
      const answer = microphone?.canAskAgain === false ? microphone : await requestMicrophone();
      silent = !answer.granted;
      setMuted(silent);
    }
    progress.current = { duration: 0, fileSize: 0 };
    const upright = orientation.current === 'portrait' || orientation.current === 'portraitUpsideDown';
    setElapsed(0);
    setRecording(true);
    void Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium).catch(() => undefined);
    try {
      const result = await camera.current.recordAsync({
        maxDuration: MAX_VIDEO_SECONDS,
        maxFileSize: MAX_VIDEO_BYTES,
        progressUpdateInterval: 0.25,
      });
      if (result?.uri) {
        onVideo({
          uri: result.uri,
          durationSeconds: Math.round(progress.current.duration * 100) / 100,
          fileSize: progress.current.fileSize > 0 ? progress.current.fileSize : null,
          width: upright ? 720 : 1280,
          height: upright ? 1280 : 720,
        });
      }
    } finally {
      setRecording(false);
    }
  };

  // Vidéo : une touche démarre et arrête ; ou on maintient enfoncé et on lâche pour arrêter.
  const held = useRef(false);
  const hold = () => {
    if (mode !== 'video' || recording) return;
    held.current = true;
    void startRecording();
  };
  const release = () => {
    if (!held.current) return;
    held.current = false;
    camera.current?.stopRecording();
  };

  const shutter = () => {
    if (mode === 'photo') {
      void takePhoto();
    } else if (recording) {
      camera.current?.stopRecording();
    } else {
      void startRecording();
    }
  };

  const top = insets.top + space[2];
  const bottom = insets.bottom + space[4];

  return (
    <View style={styles.root}>
      {granted && !mountError ? (
        <CameraView
          ref={camera}
          // Photo : un cadre 3:4, comme la photo qui sera publiée. Vidéo : 9:16, comme la vidéo filmée.
          style={[
            styles.preview,
            {
              top: insets.top + touchTarget + space[3],
              height: Math.round(screenWidth * (mode === 'photo' ? 4 / 3 : 16 / 9)),
            },
          ]}
          facing={facing}
          selectedLens={facing === 'back' ? lens : undefined}
          onAvailableLensesChanged={({ lenses: available }) => {
            const found = zoomLenses(available);
            setLenses(found);
            setLens(
              (current) => current ?? (found.some((item) => item.deviceType === WIDE) ? WIDE : undefined),
            );
          }}
          mode={mode === 'photo' ? 'picture' : 'video'}
          mute={muted}
          // Vidéo en 720p : une minute tient largement sous la limite de 100 Mo.
          videoQuality="720p"
          responsiveOrientationWhenOrientationLocked
          onResponsiveOrientationChanged={(event) => {
            orientation.current = event.orientation;
          }}
          onCameraReady={() => setReady(true)}
          onMountError={() => setMountError(true)}
          onRecordingProgress={({ duration, fileSize }) => {
            progress.current = { duration, fileSize };
            setElapsed(duration);
          }}
        />
      ) : (
        <View style={[StyleSheet.absoluteFill, styles.blocked, { paddingHorizontal: space[6] }]}>
          {permission && !granted ? (
            <>
              <Text variant="title" align="center" style={{ color: dark.text }}>
                {fr.camera.permissionTitle}
              </Text>
              <Text align="center" style={{ color: dark.textMuted }}>
                {fr.camera.permissionBody}
              </Text>
              <Button
                label={permission.canAskAgain ? fr.camera.allow : fr.camera.openSettings}
                variant="accent"
                onPress={() => void (permission.canAskAgain ? requestPermission() : Linking.openSettings())}
              />
            </>
          ) : mountError ? (
            <Text align="center" style={{ color: dark.textMuted }}>
              {fr.camera.unavailable}
            </Text>
          ) : null}
        </View>
      )}

      {/* Haut : retour, durée de la vidéo, caméra avant ou arrière. */}
      <View style={[styles.topBar, { paddingTop: top, paddingRight: space[4] + corner.width }]}>
        <Pressable
          onPress={onClose}
          disabled={recording}
          accessibilityRole="button"
          accessibilityLabel={fr.camera.close}
          hitSlop={8}
          style={styles.round}>
          <RetourIcon size={iconSize.lg} color={dark.text} />
        </Pressable>
        {mode === 'video' ? (
          <View style={[styles.timer, recording && { backgroundColor: pigments.ocreRouge }]}>
            <Text variant="bodyStrong" style={{ color: dark.text }} accessibilityLiveRegion="polite">
              {fr.camera.timer(formatSeconds(elapsed), formatSeconds(MAX_VIDEO_SECONDS))}
            </Text>
          </View>
        ) : null}
        <Pressable
          onPress={() => setFacing((current) => (current === 'back' ? 'front' : 'back'))}
          disabled={locked || !granted}
          accessibilityRole="button"
          accessibilityLabel={fr.camera.flip}
          hitSlop={8}
          style={[styles.round, (!granted || recording) && styles.hidden]}>
          <FlipIcon size={iconSize.lg} color={dark.text} />
        </Pressable>
      </View>

      {/* Bas : l'album, le déclencheur, le choix photo ou vidéo. */}
      <View style={[styles.bottom, { paddingBottom: bottom }]}>
        {error ? (
          <View style={styles.error}>
            <Text variant="caption" align="center" style={{ color: dark.text }}>
              {error}
            </Text>
          </View>
        ) : null}
        <View style={styles.controls}>
          <View style={styles.side}>
            <Pressable
              onPress={onGallery}
              disabled={locked}
              accessibilityRole="button"
              accessibilityLabel={fr.camera.gallery}
              hitSlop={8}
              style={[styles.gallery, recording && styles.hidden]}>
              {/* Ta dernière photo, comme sur Instagram ; sans accès à la pellicule, l'icône. */}
              {lastPhoto ? (
                <Image source={{ uri: lastPhoto }} style={styles.galleryThumb} contentFit="cover" />
              ) : (
                <BibliothequeIcon size={iconSize.lg} color={dark.text} />
              )}
            </Pressable>
          </View>

          <Pressable
            onPress={shutter}
            onLongPress={hold}
            delayLongPress={250}
            onPressOut={release}
            disabled={busy || !granted || !ready}
            accessibilityRole="button"
            accessibilityLabel={
              mode === 'photo' ? fr.camera.shoot : recording ? fr.camera.stop : fr.camera.record
            }
            style={({ pressed }) => [styles.shutter, { opacity: pressed ? 0.8 : 1 }]}>
            {busy ? (
              <ActivityIndicator color={dark.text} />
            ) : (
              <View
                style={[
                  mode === 'photo' ? styles.shutterPhoto : styles.shutterVideo,
                  recording && styles.shutterStop,
                ]}
              />
            )}
          </Pressable>

          {/* Les zooms de l'appareil (caméra arrière seulement). */}
          <View style={[styles.side, styles.sideEnd]}>
            {facing === 'back' && lenses.length > 1 && !recording ? (
              <View style={styles.zooms}>
                {lenses.map((item) => {
                  const active = (lens ?? WIDE) === item.deviceType;
                  return (
                    <Pressable
                      key={item.deviceType}
                      onPress={() => setLens(item.deviceType)}
                      disabled={busy}
                      accessibilityRole="button"
                      accessibilityLabel={fr.camera.zoom(item.label)}
                      accessibilityState={{ selected: active }}
                      hitSlop={4}
                      style={[styles.zoom, active && styles.zoomActive]}>
                      <Text variant="label" style={{ color: active ? pigments.ocreJauneVif : dark.text }}>
                        {item.label}
                      </Text>
                    </Pressable>
                  );
                })}
              </View>
            ) : null}
          </View>
        </View>

        <View style={[styles.modes, (recording || !onModeChange) && styles.hidden]}>
          {(['photo', 'video'] as const).map((option) => (
            <Pressable
              key={option}
              onPress={() => onModeChange?.(option)}
              disabled={locked || !onModeChange}
              accessibilityRole="button"
              accessibilityState={{ selected: mode === option }}
              hitSlop={6}
              style={styles.mode}>
              <Text
                variant="bodyStrong"
                style={{ color: mode === option ? pigments.ocreJauneVif : dark.textMuted }}>
                {option === 'photo' ? fr.camera.modePhoto : fr.camera.modeVideo}
              </Text>
            </Pressable>
          ))}
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: '#000' },
  blocked: {
    alignItems: 'center',
    justifyContent: 'center',
    gap: space[4],
    backgroundColor: dark.background,
  },
  topBar: {
    position: 'absolute',
    left: 0,
    right: 0,
    top: 0,
    paddingHorizontal: space[4],
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  round: {
    width: touchTarget,
    height: touchTarget,
    borderRadius: touchTarget / 2,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(0,0,0,0.35)',
  },
  timer: {
    paddingHorizontal: space[3],
    paddingVertical: space[1],
    borderRadius: radius.md,
    backgroundColor: 'rgba(0,0,0,0.45)',
  },
  hidden: { opacity: 0 },
  bottom: { position: 'absolute', left: 0, right: 0, bottom: 0, gap: space[4], paddingHorizontal: space[6] },
  error: {
    alignSelf: 'center',
    paddingHorizontal: space[3],
    paddingVertical: space[2],
    borderRadius: radius.md,
    backgroundColor: 'rgba(0,0,0,0.6)',
  },
  preview: { position: 'absolute', left: 0, right: 0 },
  controls: { flexDirection: 'row', alignItems: 'center' },
  // Trois colonnes égales : le déclencheur reste exactement au centre.
  side: { flex: 1, alignItems: 'flex-start' },
  sideEnd: { alignItems: 'flex-end' },
  zooms: {
    flexDirection: 'row',
    gap: space[1],
    padding: 3,
    borderRadius: radius.pill,
    backgroundColor: 'rgba(0,0,0,0.45)',
  },
  zoom: {
    minWidth: 34,
    height: 34,
    borderRadius: 17,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 6,
  },
  zoomActive: { backgroundColor: 'rgba(0,0,0,0.6)' },
  gallery: {
    width: 52,
    height: 52,
    borderRadius: radius.md,
    borderWidth: 2,
    borderColor: dark.text,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(0,0,0,0.35)',
    overflow: 'hidden',
  },
  galleryThumb: { width: '100%', height: '100%' },
  shutter: {
    width: SHUTTER,
    height: SHUTTER,
    borderRadius: SHUTTER / 2,
    borderWidth: 5,
    borderColor: dark.text,
    alignItems: 'center',
    justifyContent: 'center',
  },
  shutterPhoto: {
    width: SHUTTER - 18,
    height: SHUTTER - 18,
    borderRadius: (SHUTTER - 18) / 2,
    backgroundColor: dark.text,
  },
  shutterVideo: {
    width: SHUTTER - 18,
    height: SHUTTER - 18,
    borderRadius: (SHUTTER - 18) / 2,
    backgroundColor: pigments.ocreRouge,
  },
  shutterStop: { width: 30, height: 30, borderRadius: 6 },
  modes: { flexDirection: 'row', justifyContent: 'center', gap: space[6] },
  mode: { minHeight: 32, justifyContent: 'center' },
});
