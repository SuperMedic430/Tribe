import { randomUUID } from 'expo-crypto';
import { Image } from 'expo-image';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useEffect, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { RetourIcon } from '@/brand/generated/icons';
import { Button } from '@/components/Button';
import { CameraCapture, type CaptureMode, type RecordedVideo } from '@/components/CameraCapture';
import { ErrorText } from '@/components/ErrorText';
import { FormScreen } from '@/components/FormScreen';
import { Text } from '@/components/Text';
import { TextField } from '@/components/TextField';
import { VideoPlayer } from '@/components/VideoPlayer';
import { mediaAspectRatio } from '@/features/posts/display';
import { usePublish } from '@/features/posts/hooks';
import { MediaPermissionError, pickPhotos, pickVideo, preparePhoto } from '@/features/posts/media';
import {
  bodyLength,
  draftProblem,
  freeSlot,
  isComposeKind,
  MAX_BODY_LENGTH,
  MAX_PHOTOS,
  type DraftMedia,
} from '@/features/posts/rules';
import { fr } from '@/i18n/fr';
import { errorMessage } from '@/lib/errors';
import { useStatusCorner } from '@/lib/status-corner';
import { iconSize, radius, space, touchTarget, useTheme } from '@/theme';

export default function ComposeScreen() {
  const params = useLocalSearchParams<{ type?: string }>();
  const kind = isComposeKind(params.type) ? params.type : 'text';
  return kind === 'text' ? <TextCompose /> : <MediaCompose initialMode={kind} />;
}

/** Le libellé du bouton Publier, qui suit l'envoi des fichiers. */
function publishLabelFor(publish: ReturnType<typeof usePublish>): string {
  if (publish.isError) return fr.compose.retry;
  if (publish.progress && publish.progress.total > 0 && publish.progress.sent < publish.progress.total) {
    return fr.compose.sending(publish.progress.sent + 1, publish.progress.total);
  }
  return publish.isPending ? fr.compose.publishing : fr.compose.publish;
}

/** Une publication texte : un champ et le bouton Publier. */
function TextCompose() {
  const router = useRouter();
  // L'identifiant est choisi une fois par brouillon : relancer l'envoi ne crée jamais de doublon.
  const [postId] = useState(() => randomUUID());
  const [body, setBody] = useState('');
  const publish = usePublish();
  const { discard } = publish;
  useEffect(() => discard, [discard]);

  const problem = draftProblem('text', body, []);
  const publishLabel = publishLabelFor(publish);

  return (
    <FormScreen title={fr.compose.titleText} onBack={() => router.back()}>
      <TextField
        label={fr.compose.bodyLabel}
        placeholder={fr.compose.bodyPlaceholder}
        value={body}
        onChangeText={setBody}
        multiline
        autoFocus
        editable={!publish.isPending}
        hint={fr.compose.counter(bodyLength(body), MAX_BODY_LENGTH)}
        error={problem === 'tooLong' ? fr.compose.problems.tooLong : null}
      />
      <ErrorText
        message={publish.isError ? `${errorMessage(publish.error)} ${fr.compose.retryHint}` : null}
      />
      <Button
        label={publishLabel}
        loading={publish.isPending}
        disabled={problem !== null || publish.isPending}
        onPress={() =>
          publish.mutate({ postId, body, media: [] }, { onSuccess: () => router.replace('/profil') })
        }
      />
    </FormScreen>
  );
}

/**
 * Une photo ou une vidéo : on tombe directement sur l'appareil photo, l'album est en bas à gauche.
 * Une fois la photo prise (ou choisie), on la voit en grand et on publie. Pas de légende : la photo suffit.
 */
function MediaCompose({ initialMode }: { initialMode: CaptureMode }) {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const corner = useStatusCorner();
  const { colors } = useTheme();
  const [postId] = useState(() => randomUUID());
  const [mode, setMode] = useState<CaptureMode>(initialMode);
  const [media, setMedia] = useState<DraftMedia[]>([]);
  const [stage, setStage] = useState<'camera' | 'review'>('camera');
  const [selected, setSelected] = useState(0);
  const [picking, setPicking] = useState(false);
  const [pickError, setPickError] = useState<string | null>(null);
  const publish = usePublish();
  const { discard } = publish;

  // Si la personne quitte l'écran sans publier, on efface ce qui avait déjà été envoyé.
  useEffect(() => discard, [discard]);

  const problem = draftProblem(mode, '', media);
  const busy = picking || publish.isPending;

  const addPhotos = (photos: Omit<DraftMedia, 'slot'>[]) => {
    if (photos.length === 0) return;
    // La dernière photo ajoutée s'affiche en grand (l'index est ramené dans la liste à l'affichage).
    setSelected(MAX_PHOTOS);
    setMedia((current) => {
      const next = [...current];
      for (const photo of photos) {
        const slot = freeSlot(next);
        if (slot !== null) next.push({ ...photo, slot });
      }
      return next;
    });
    setStage('review');
  };

  const run = async (task: () => Promise<void>) => {
    setPickError(null);
    publish.reset();
    setPicking(true);
    try {
      await task();
    } catch (error) {
      setPickError(
        error instanceof MediaPermissionError
          ? error.source === 'camera'
            ? fr.compose.cameraPermission
            : fr.compose.libraryPermission
          : errorMessage(error),
      );
    } finally {
      setPicking(false);
    }
  };

  const openGallery = () =>
    void run(async () => {
      if (mode === 'video') {
        const video = await pickVideo('library');
        if (video) {
          setMedia([{ ...video, slot: 0 }]);
          setStage('review');
        }
      } else {
        addPhotos(await pickPhotos('library', MAX_PHOTOS - media.length));
      }
    });

  const onPhoto = (uri: string) =>
    void run(async () => addPhotos([await preparePhoto(uri, { frame: true })]));

  const onVideo = (video: RecordedVideo) => {
    setPickError(null);
    setMedia([{ kind: 'video', mimeType: null, ...video, slot: 0 }]);
    setStage('review');
  };

  const backToCamera = () => {
    publish.reset();
    setPickError(null);
    // Une vidéo se reprend en entier ; les photos déjà prises restent, on en ajoute.
    if (mode === 'video') setMedia([]);
    setStage('camera');
  };

  const remove = (slot: number) => {
    const next = media.filter((item) => item.slot !== slot);
    setMedia(next);
    setSelected((current) => Math.min(current, Math.max(0, next.length - 1)));
    if (next.length === 0) setStage('camera');
  };

  if (stage === 'camera') {
    return (
      <CameraCapture
        mode={mode}
        // Des photos sont déjà prises : on reste en photo.
        onModeChange={media.length === 0 ? setMode : undefined}
        onPhoto={onPhoto}
        onVideo={onVideo}
        onGallery={openGallery}
        onClose={() => (media.length > 0 ? setStage('review') : router.back())}
        busy={picking}
        error={pickError}
      />
    );
  }

  const shown = Math.min(selected, media.length - 1);
  const current = media[shown];
  const problemMessage = problem === null || problem === 'empty' ? null : fr.compose.problems[problem];

  return (
    <View style={[styles.root, { backgroundColor: colors.background }]}>
      <View
        style={[
          styles.header,
          // iPhone Duo : l'en-tête s'arrête avant le coin de l'heure et du réseau.
          { paddingTop: insets.top + space[2], paddingRight: space[4] + corner.width },
        ]}>
        <Pressable
          onPress={backToCamera}
          disabled={publish.isPending}
          accessibilityRole="button"
          accessibilityLabel={mode === 'video' ? fr.camera.retake : fr.common.back}
          hitSlop={8}
          style={styles.headerButton}>
          <RetourIcon size={iconSize.lg} color={colors.text} />
        </Pressable>
        <Text variant="heading" accessibilityRole="header">
          {mode === 'video' ? fr.compose.titleVideo : fr.compose.titlePhoto}
        </Text>
        <View style={styles.headerButton} />
      </View>

      <ScrollView contentContainerStyle={styles.content}>
        {current?.kind === 'video' ? (
          <VideoPlayer
            key={current.uri}
            uri={current.uri}
            // L'aperçu a la forme de la vidéo : debout si elle a été filmée debout.
            style={{ aspectRatio: mediaAspectRatio(current, 9 / 16), maxHeight: 560, alignSelf: 'center' }}
            // Certains appareils ne donnent pas la durée : on prend celle que le lecteur mesure.
            onDuration={(seconds) =>
              setMedia((items) =>
                items[0] && !(items[0].durationSeconds && items[0].durationSeconds > 0)
                  ? [{ ...items[0], durationSeconds: seconds }]
                  : items,
              )
            }
          />
        ) : current ? (
          <Image
            source={{ uri: current.uri }}
            style={[styles.preview, { aspectRatio: mediaAspectRatio(current) }]}
            contentFit="cover"
            accessibilityLabel={fr.post.photo(shown + 1, media.length)}
          />
        ) : null}

        {mode === 'photo' ? (
          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.strip}>
            {media.map((item, index) => (
              <View key={item.slot} style={styles.thumb}>
                <Pressable
                  onPress={() => setSelected(index)}
                  accessibilityRole="button"
                  accessibilityLabel={fr.post.photo(index + 1, media.length)}
                  accessibilityState={{ selected: index === shown }}>
                  <Image
                    source={{ uri: item.uri }}
                    style={[
                      styles.thumbImage,
                      { borderColor: index === shown ? colors.text : 'transparent' },
                    ]}
                    contentFit="cover"
                  />
                </Pressable>
                <Pressable
                  onPress={() => remove(item.slot)}
                  disabled={busy}
                  accessibilityRole="button"
                  accessibilityLabel={fr.compose.removePhoto(index + 1)}
                  hitSlop={8}
                  style={[styles.remove, { backgroundColor: colors.text }]}>
                  <Text variant="bodyStrong" style={{ color: colors.background }}>
                    ×
                  </Text>
                </Pressable>
              </View>
            ))}
            {media.length < MAX_PHOTOS ? (
              <Pressable
                onPress={backToCamera}
                disabled={busy}
                accessibilityRole="button"
                accessibilityLabel={fr.camera.addAnother}
                style={[styles.add, { borderColor: colors.border }]}>
                <Text variant="title" tone="muted">
                  +
                </Text>
              </Pressable>
            ) : null}
          </ScrollView>
        ) : null}
        {mode === 'photo' ? (
          <Text tone="muted" variant="caption">
            {fr.compose.photoCount(media.length, MAX_PHOTOS)}
          </Text>
        ) : null}

        {picking ? (
          <Text tone="muted" accessibilityLiveRegion="polite">
            {fr.compose.preparing}
          </Text>
        ) : null}
        <ErrorText message={pickError} />
        <ErrorText message={problemMessage} />
        <ErrorText
          message={publish.isError ? `${errorMessage(publish.error)} ${fr.compose.retryHint}` : null}
        />
      </ScrollView>

      <View style={[styles.footer, { paddingBottom: insets.bottom + space[4] }]}>
        <Button
          label={publishLabelFor(publish)}
          loading={publish.isPending}
          disabled={problem !== null || busy}
          onPress={() =>
            publish.mutate({ postId, body: '', media }, { onSuccess: () => router.replace('/profil') })
          }
        />
      </View>
    </View>
  );
}

const THUMB = 64;

const styles = StyleSheet.create({
  root: { flex: 1 },
  header: {
    paddingHorizontal: space[4],
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  headerButton: { width: touchTarget, height: touchTarget, justifyContent: 'center' },
  content: { paddingHorizontal: space[4], paddingTop: space[3], paddingBottom: space[4], gap: space[3] },
  preview: { width: '100%', borderRadius: radius.lg },
  strip: { gap: space[3], paddingTop: space[2], paddingRight: space[2] },
  thumb: { width: THUMB, height: THUMB },
  thumbImage: { width: THUMB, height: THUMB, borderRadius: radius.md, borderWidth: 2 },
  add: {
    width: THUMB,
    height: THUMB,
    borderRadius: radius.md,
    borderWidth: 2,
    borderStyle: 'dashed',
    alignItems: 'center',
    justifyContent: 'center',
  },
  remove: {
    position: 'absolute',
    top: -8,
    right: -8,
    width: 24,
    height: 24,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  footer: { paddingHorizontal: space[4], paddingTop: space[2] },
});
