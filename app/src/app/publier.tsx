import { randomUUID } from 'expo-crypto';
import { Image } from 'expo-image';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useEffect, useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';

import { Button } from '@/components/Button';
import { ErrorText } from '@/components/ErrorText';
import { FormScreen } from '@/components/FormScreen';
import { Text } from '@/components/Text';
import { TextField } from '@/components/TextField';
import { VideoPlayer } from '@/components/VideoPlayer';
import { mediaAspectRatio } from '@/features/posts/display';
import { usePublish } from '@/features/posts/hooks';
import { MediaPermissionError, pickPhotos, pickVideo, type MediaSource } from '@/features/posts/media';
import {
  bodyLength,
  draftProblem,
  freeSlot,
  isComposeKind,
  MAX_BODY_LENGTH,
  MAX_PHOTOS,
  type ComposeKind,
  type DraftMedia,
} from '@/features/posts/rules';
import { fr } from '@/i18n/fr';
import { errorMessage } from '@/lib/errors';
import { radius, space, useTheme } from '@/theme';

const TITLES: Record<ComposeKind, string> = {
  text: fr.compose.titleText,
  photo: fr.compose.titlePhoto,
  video: fr.compose.titleVideo,
};

export default function ComposeScreen() {
  const router = useRouter();
  const { colors } = useTheme();
  const params = useLocalSearchParams<{ type?: string }>();
  const kind: ComposeKind = isComposeKind(params.type) ? params.type : 'text';

  // L'identifiant est choisi une fois par brouillon : relancer l'envoi ne crée jamais de doublon.
  const [postId] = useState(() => randomUUID());
  const [body, setBody] = useState('');
  const [media, setMedia] = useState<DraftMedia[]>([]);
  const [picking, setPicking] = useState(false);
  const [pickError, setPickError] = useState<string | null>(null);
  const publish = usePublish();
  const { discard } = publish;

  // Si la personne quitte l'écran sans publier, on efface ce qui avait déjà été envoyé.
  useEffect(() => discard, [discard]);

  const problem = draftProblem(kind, body, media);
  const busy = picking || publish.isPending;

  const pick = async (source: MediaSource) => {
    setPickError(null);
    publish.reset();
    setPicking(true);
    try {
      if (kind === 'video') {
        const video = await pickVideo(source);
        if (video) setMedia([{ ...video, slot: 0 }]);
      } else {
        const photos = await pickPhotos(source, MAX_PHOTOS - media.length);
        setMedia((current) => {
          const next = [...current];
          for (const photo of photos) {
            const slot = freeSlot(next);
            if (slot !== null) next.push({ ...photo, slot });
          }
          return next;
        });
      }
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

  const submit = () => {
    if (problem !== null) return;
    publish.mutate({ postId, body, media }, { onSuccess: () => router.replace('/profil') });
  };

  const problemMessage = problem === null || problem === 'empty' ? null : fr.compose.problems[problem];
  const publishLabel = publish.isError
    ? fr.compose.retry
    : publish.progress && publish.progress.total > 0 && publish.progress.sent < publish.progress.total
      ? fr.compose.sending(publish.progress.sent + 1, publish.progress.total)
      : publish.isPending
        ? fr.compose.publishing
        : fr.compose.publish;

  return (
    <FormScreen title={TITLES[kind]} onBack={() => router.back()}>
      {kind === 'photo' ? (
        <View style={styles.block}>
          {media.length > 0 ? (
            <View style={styles.grid}>
              {media.map((item, index) => (
                <View key={item.slot} style={styles.thumb}>
                  <Image source={{ uri: item.uri }} style={styles.thumbImage} contentFit="cover" />
                  <Pressable
                    onPress={() => setMedia((current) => current.filter((other) => other.slot !== item.slot))}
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
            </View>
          ) : null}
          <Text tone="muted">
            {media.length > 0 ? fr.compose.photoCount(media.length, MAX_PHOTOS) : fr.compose.photoRule}
          </Text>
          {media.length < MAX_PHOTOS ? (
            <>
              <Button
                label={fr.compose.takePhoto}
                variant="secondary"
                disabled={busy}
                onPress={() => void pick('camera')}
              />
              <Button
                label={fr.compose.choosePhotos}
                variant="secondary"
                disabled={busy}
                onPress={() => void pick('library')}
              />
            </>
          ) : null}
        </View>
      ) : null}

      {kind === 'video' ? (
        <View style={styles.block}>
          {media[0] ? (
            <VideoPlayer
              key={media[0].uri}
              uri={media[0].uri}
              // L'aperçu a la forme de la vidéo : debout si elle a été filmée debout.
              style={{ aspectRatio: mediaAspectRatio(media[0]) }}
              // Certains appareils ne donnent pas la durée : on prend celle que le lecteur mesure.
              onDuration={(seconds) =>
                setMedia((current) =>
                  current[0] && !(current[0].durationSeconds && current[0].durationSeconds > 0)
                    ? [{ ...current[0], durationSeconds: seconds }]
                    : current,
                )
              }
            />
          ) : null}
          <Text tone="muted">{fr.compose.videoRule}</Text>
          <Button
            label={fr.compose.recordVideo}
            variant="secondary"
            disabled={busy}
            onPress={() => void pick('camera')}
          />
          <Button
            label={media[0] ? fr.compose.changeVideo : fr.compose.chooseVideo}
            variant="secondary"
            disabled={busy}
            onPress={() => void pick('library')}
          />
        </View>
      ) : null}

      {picking ? (
        <Text tone="muted" accessibilityLiveRegion="polite">
          {fr.compose.preparing}
        </Text>
      ) : null}
      <ErrorText message={pickError} />

      <TextField
        label={kind === 'text' ? fr.compose.bodyLabel : fr.compose.captionLabel}
        placeholder={kind === 'text' ? fr.compose.bodyPlaceholder : fr.compose.captionPlaceholder}
        value={body}
        onChangeText={setBody}
        multiline
        autoFocus={kind === 'text'}
        editable={!publish.isPending}
        hint={fr.compose.counter(bodyLength(body), MAX_BODY_LENGTH)}
        error={problem === 'tooLong' ? fr.compose.problems.tooLong : null}
      />

      <ErrorText message={problem === 'tooLong' ? null : problemMessage} />
      <ErrorText
        message={publish.isError ? `${errorMessage(publish.error)} ${fr.compose.retryHint}` : null}
      />
      <Button
        label={publishLabel}
        loading={publish.isPending}
        disabled={problem !== null || busy}
        onPress={submit}
      />
    </FormScreen>
  );
}

const THUMB = 96;

const styles = StyleSheet.create({
  block: { gap: space[3] },
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: space[3] },
  thumb: { width: THUMB, height: THUMB },
  thumbImage: { width: THUMB, height: THUMB, borderRadius: radius.md },
  remove: {
    position: 'absolute',
    top: -8,
    right: -8,
    width: 28,
    height: 28,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
