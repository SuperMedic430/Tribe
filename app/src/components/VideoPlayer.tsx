import { useEventListener } from 'expo';
import { useVideoPlayer, VideoView } from 'expo-video';
import { StyleSheet, type ViewStyle } from 'react-native';

import { fr } from '@/i18n/fr';
import { radius } from '@/theme';

/** Une vidéo avec les commandes du téléphone. Elle ne démarre que si on appuie sur lecture. */
type VideoPlayerProps = {
  uri: string;
  style?: ViewStyle;
  /** Appelé quand la vidéo est lue : donne sa vraie durée, en secondes. */
  onDuration?: (seconds: number) => void;
};

export function VideoPlayer({ uri, style, onDuration }: VideoPlayerProps) {
  const player = useVideoPlayer(uri, (created) => {
    created.loop = false;
  });
  const report = (seconds: number) => {
    if (Number.isFinite(seconds) && seconds > 0) onDuration?.(Math.round(seconds * 100) / 100);
  };
  // Sur téléphone, la durée arrive avec le chargement ; sur le web, quand la vidéo est prête.
  useEventListener(player, 'sourceLoad', ({ duration }) => report(duration));
  useEventListener(player, 'statusChange', ({ status }) => {
    if (status === 'readyToPlay') report(player.duration);
  });
  return (
    <VideoView
      player={player}
      nativeControls
      contentFit="contain"
      style={[styles.root, style]}
      accessibilityLabel={fr.post.video}
    />
  );
}

const styles = StyleSheet.create({
  root: { width: '100%', aspectRatio: 1, borderRadius: radius.lg, backgroundColor: '#14110F' },
});
