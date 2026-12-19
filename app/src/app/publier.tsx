import { randomUUID } from 'expo-crypto';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useEffect, useState } from 'react';
import { Alert, KeyboardAvoidingView, Platform, Pressable, StyleSheet, TextInput, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Svg, { Path } from 'react-native-svg';

import { Button } from '@/components/Button';
import { CameraCapture, type CaptureMode, type RecordedVideo } from '@/components/CameraCapture';
import { ErrorText } from '@/components/ErrorText';
import { FormScreen } from '@/components/FormScreen';
import { MediaReview } from '@/components/MediaReview';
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
  moveItem,
  type DraftMedia,
} from '@/features/posts/rules';
import { fr } from '@/i18n/fr';
import { errorMessage } from '@/lib/errors';
import { useKeyboardHeight } from '@/lib/keyboard';
import { useStatusCorner } from '@/lib/status-corner';
import { fonts, fontSize, iconSize, radius, space, touchTarget, useTheme } from '@/theme';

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
 * Une fois la photo prise (ou choisie), on la voit en grand, on peut lui écrire une légende juste
 * dessous (toujours visible, même sur l'iPhone Duo), et on publie.
 */
function MediaCompose({ initialMode }: { initialMode: CaptureMode }) {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const corner = useStatusCorner();
  const { colors } = useTheme();
  const [postId] = useState(() => randomUUID());
  const [mode, setMode] = useState<CaptureMode>(initialMode);
  const [media, setMedia] = useState<DraftMedia[]>([]);
  const [caption, setCaption] = useState('');
  const typing = useKeyboardHeight() > 0;
  const [stage, setStage] = useState<'camera' | 'review'>('camera');
  const [selected, setSelected] = useState(0);
  const [retakeSlot, setRetakeSlot] = useState<number | null>(null);
  const [picking, setPicking] = useState(false);
  const [pickError, setPickError] = useState<string | null>(null);
  const publish = usePublish();
  const { discard } = publish;

  // Si la personne quitte l'écran sans publier, on efface ce qui avait déjà été envoyé.
  useEffect(() => discard, [discard]);

  const problem = draftProblem(mode, caption, media);
  const busy = picking || publish.isPending;

  const addPhotos = (photos: Omit<DraftMedia, 'slot'>[]) => {
    if (photos.length === 0) return;
    if (retakeSlot !== null) {
      // La photo reprise remplace l'ancienne, à la même place.
      const [photo] = photos;
      const slot = retakeSlot;
      setRetakeSlot(null);
      setMedia((current) => current.map((item) => (item.slot === slot && photo ? { ...photo, slot } : item)));
      setStage('review');
      return;
    }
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
        addPhotos(await pickPhotos('library', retakeSlot !== null ? 1 : MAX_PHOTOS - media.length));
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

  /** Reprendre une photo : la nouvelle prend sa place dans le carrousel. Une vidéo se reprend en entier. */
  const retake = (slot: number) => {
    if (mode === 'video') {
      backToCamera();
      return;
    }
    publish.reset();
    setPickError(null);
    setRetakeSlot(slot);
    setStage('camera');
  };

  const addMore = () => {
    setRetakeSlot(null);
    backToCamera();
  };

  const move = (from: number, to: number) => {
    setMedia((items) => moveItem(items, from, to));
    setSelected(Math.max(0, Math.min(media.length - 1, to)));
  };

  // Annuler : on quitte sans publier. Avec plusieurs photos, on demande d'abord.
  const cancel = () => {
    if (media.length < 2) {
      router.back();
      return;
    }
    Alert.alert(fr.compose.cancelTitle, fr.compose.cancelBody(media.length), [
      { text: fr.compose.keep, style: 'cancel' },
      { text: fr.compose.cancel, style: 'destructive', onPress: () => router.back() },
    ]);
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
        onClose={() => {
          setRetakeSlot(null);
          if (media.length > 0) setStage('review');
          else router.back();
        }}
        busy={picking}
        error={pickError}
      />
    );
  }

  const problemMessage = problem === null || problem === 'empty' ? null : fr.compose.problems[problem];
  const duo = corner.width > 0;
  const publishLabel =
    publish.isPending || publish.isError
      ? publishLabelFor(publish)
      : mode === 'photo'
        ? fr.compose.publishPhotos(media.length)
        : fr.compose.publish;
  const doPublish = () =>
    publish.mutate({ postId, body: caption, media }, { onSuccess: () => router.replace('/profil') });
  const canPublish = problem === null && !busy;

  return (
    <KeyboardAvoidingView
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      style={[styles.root, { backgroundColor: colors.background }]}>
      <View
        style={[
          styles.header,
          // iPhone Duo : l'en-tête s'arrête avant le coin de l'heure et du réseau.
          { paddingTop: insets.top + space[2], paddingRight: space[4] + corner.width },
        ]}>
        <Pressable
          onPress={cancel}
          disabled={publish.isPending}
          accessibilityRole="button"
          accessibilityLabel={fr.compose.cancel}
          hitSlop={8}
          style={styles.cancel}>
          <CloseGlyph color={colors.text} />
          <Text variant="bodyStrong">{fr.compose.cancel}</Text>
        </Pressable>
        {duo ? null : (
          <Text variant="bodyStrong" tone="muted" accessibilityRole="header">
            {mode === 'video'
              ? fr.compose.titleVideo
              : fr.compose.position(Math.min(selected, media.length - 1) + 1, media.length)}
          </Text>
        )}
        {duo ? (
          <View />
        ) : (
          <Button
            // Dans l'en-tête, un seul mot ; le nombre de photos se lit déjà au centre.
            label={publish.isPending || publish.isError ? publishLabel : fr.compose.publish}
            variant="accent"
            loading={publish.isPending}
            disabled={!canPublish}
            onPress={doPublish}
            style={styles.headerPublish}
          />
        )}
      </View>

      <View style={[styles.body, { paddingRight: space[3] + corner.width }]}>
        <MediaReview
          media={media}
          selected={selected}
          onSelect={setSelected}
          onRetake={retake}
          onRemove={mode === 'photo' ? remove : undefined}
          onMove={mode === 'photo' ? move : undefined}
          onAdd={mode === 'photo' ? addMore : undefined}
          disabled={busy}
          // Pendant qu'on écrit la légende, la photo garde toute la place.
          compact={typing}
          renderVideo={(item, size) => (
            <VideoPlayer
              key={item.uri}
              uri={item.uri}
              // L'aperçu a la forme de la vidéo : debout si elle a été filmée debout.
              style={{
                aspectRatio: mediaAspectRatio(item, 9 / 16),
                maxWidth: size.width,
                maxHeight: size.height,
                height: size.height,
              }}
              // Certains appareils ne donnent pas la durée : on prend celle que le lecteur mesure.
              onDuration={(seconds) =>
                setMedia((items) =>
                  items[0] && !(items[0].durationSeconds && items[0].durationSeconds > 0)
                    ? [{ ...items[0], durationSeconds: seconds }]
                    : items,
                )
              }
            />
          )}
        />
      </View>

      <View style={[styles.footer, { paddingBottom: (typing ? 0 : insets.bottom) + space[3] }]}>
        <View style={[styles.captionBox, { backgroundColor: colors.surface, borderColor: colors.border }]}>
          <TextInput
            value={caption}
            onChangeText={setCaption}
            placeholder={fr.compose.captionPlaceholder}
            placeholderTextColor={colors.textMuted}
            selectionColor={colors.accent}
            accessibilityLabel={fr.compose.captionLabel}
            multiline
            editable={!publish.isPending}
            style={[styles.caption, webNoOutline, { color: colors.text }]}
          />
        </View>
        {picking ? (
          <Text tone="muted" variant="caption" accessibilityLiveRegion="polite">
            {fr.compose.preparing}
          </Text>
        ) : null}
        <ErrorText message={pickError} />
        <ErrorText message={problemMessage} />
        <ErrorText
          message={publish.isError ? `${errorMessage(publish.error)} ${fr.compose.retryHint}` : null}
        />
        {duo ? (
          <Button
            label={publishLabel}
            variant="accent"
            loading={publish.isPending}
            disabled={!canPublish}
            onPress={doPublish}
          />
        ) : null}
      </View>
    </KeyboardAvoidingView>
  );
}

// Sur le web (aperçu), le cadre du champ sert déjà d'indicateur de focus.
const webNoOutline = Platform.OS === 'web' ? ({ outlineStyle: 'none' } as object) : null;

function CloseGlyph({ color }: { color: string }) {
  return (
    <Svg width={iconSize.md} height={iconSize.md} viewBox="0 0 24 24" fill="none">
      <Path d="M6 6l12 12M18 6L6 18" stroke={color} strokeWidth={2.2} strokeLinecap="round" />
    </Svg>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  header: {
    paddingHorizontal: space[3],
    paddingBottom: space[2],
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: space[2],
  },
  cancel: { flexDirection: 'row', alignItems: 'center', gap: space[1], minHeight: touchTarget },
  headerPublish: { minHeight: touchTarget, paddingHorizontal: space[4] },
  body: { flex: 1, paddingLeft: space[3] },
  footer: { paddingHorizontal: space[3], paddingTop: space[2], gap: space[2] },
  // La légende : une ligne au repos, jusqu'à quatre quand on écrit.
  captionBox: {
    minHeight: touchTarget,
    maxHeight: 104,
    justifyContent: 'center',
    paddingHorizontal: space[4],
    borderRadius: radius.md,
    borderWidth: 1.5,
  },
  caption: {
    fontFamily: fonts.body,
    fontSize: fontSize.md,
    paddingVertical: Platform.OS === 'ios' ? 10 : 6,
  },
});
