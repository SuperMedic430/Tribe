import * as Clipboard from 'expo-clipboard';
import { useState } from 'react';
import { StyleSheet, View } from 'react-native';
import Svg, { Path } from 'react-native-svg';

import { EcrireIcon, SignalerIcon, type IconProps } from '@/brand/generated/icons';
import type { Post } from '@/features/posts/api';
import { postLink } from '@/features/invite/link';
import { useDeletePost, useEditPost, useReportPost } from '@/features/posts/hooks';
import { bodyLength, MAX_BODY_LENGTH } from '@/features/posts/rules';
import { fr } from '@/i18n/fr';
import { errorMessage } from '@/lib/errors';
import { space, useTheme } from '@/theme';

import { BottomSheet, SheetRow } from './BottomSheet';
import { Button } from './Button';
import { ErrorText } from './ErrorText';
import { Text } from './Text';
import { TextField } from './TextField';

type PostOptionsSheetProps = {
  post: Post;
  /** Vrai si c'est ma publication : je peux la modifier ou la supprimer. Sinon, je peux la signaler. */
  mine: boolean;
  visible: boolean;
  onClose: () => void;
  /** Appelé quand la publication n'est plus là pour moi : supprimée, ou signalée. */
  onGone?: () => void;
};

type Step = 'menu' | 'edit' | 'delete' | 'report';

/**
 * Le petit menu derrière « ⋯ », par-dessus la publication : modifier la légende ou supprimer (ma
 * publication), signaler (celle d'un autre). Tout se passe dans le panneau, sans changer d'écran.
 */
export function PostOptionsSheet({ post, mine, visible, onClose, onGone }: PostOptionsSheetProps) {
  return (
    <BottomSheet visible={visible} onClose={onClose} closeLabel={fr.post.closeOptions}>
      <Options post={post} mine={mine} onClose={onClose} onGone={onGone} />
    </BottomSheet>
  );
}

/** Le contenu du panneau. Monté à chaque ouverture : on repart toujours du menu. */
function Options({ post, mine, onClose, onGone }: Omit<PostOptionsSheetProps, 'visible'>) {
  const { colors } = useTheme();
  const [step, setStep] = useState<Step>('menu');
  const [draft, setDraft] = useState(post.body);
  const edit = useEditPost();
  const remove = useDeletePost();
  const report = useReportPost();
  const [copied, setCopied] = useState<'no' | 'yes' | 'failed'>('no');

  // Copier le lien de la publication, le montrer un instant, puis refermer le panneau.
  const copyLink = async () => {
    try {
      await Clipboard.setStringAsync(postLink(post.id));
      setCopied('yes');
      setTimeout(onClose, 700);
    } catch {
      setCopied('failed');
    }
  };

  const hasMedia = post.media.length > 0;
  const editLabel = !hasMedia ? fr.post.editText : post.body ? fr.post.editCaption : fr.post.addCaption;
  const length = bodyLength(draft);
  const tooLong = length > MAX_BODY_LENGTH;
  // Une publication sans photo ni vidéo doit garder un texte.
  const emptyText = !hasMedia && length === 0;
  const unchanged = draft.trim() === post.body;

  if (step === 'edit') {
    return (
      <View style={styles.panel}>
        <Text variant="heading" accessibilityRole="header">
          {editLabel}
        </Text>
        <TextField
          label={hasMedia ? fr.post.captionLabel : fr.compose.bodyLabel}
          placeholder={hasMedia ? fr.post.captionPlaceholder : fr.compose.bodyPlaceholder}
          value={draft}
          onChangeText={setDraft}
          multiline
          autoFocus
          editable={!edit.isPending}
          hint={fr.compose.counter(length, MAX_BODY_LENGTH)}
          error={tooLong ? fr.compose.problems.tooLong : emptyText ? fr.post.textRequired : null}
        />
        <ErrorText message={edit.isError ? errorMessage(edit.error) : null} />
        <Button
          label={fr.common.save}
          variant="accent"
          loading={edit.isPending}
          disabled={tooLong || emptyText || unchanged}
          onPress={() => edit.mutate({ postId: post.id, body: draft }, { onSuccess: onClose })}
        />
        <Button label={fr.common.cancel} variant="ghost" disabled={edit.isPending} onPress={onClose} />
      </View>
    );
  }

  if (step === 'delete' || step === 'report') {
    const action = step === 'delete' ? remove : report;
    const done = () => {
      onClose();
      onGone?.();
    };
    return (
      <View style={styles.panel}>
        <Text variant="heading" accessibilityRole="header">
          {step === 'delete' ? fr.post.deleteTitle : fr.post.reportTitle}
        </Text>
        <Text>{step === 'delete' ? fr.post.deleteBody : fr.post.reportBody}</Text>
        <ErrorText message={action.isError ? errorMessage(action.error) : null} />
        <Button
          label={step === 'delete' ? fr.post.deleteConfirm : fr.post.reportConfirm}
          variant="accent"
          loading={action.isPending}
          onPress={() =>
            step === 'delete'
              ? remove.mutate(post, { onSuccess: done })
              : report.mutate(post.id, { onSuccess: done })
          }
        />
        <Button
          label={fr.common.cancel}
          variant="ghost"
          disabled={action.isPending}
          onPress={() => setStep('menu')}
        />
      </View>
    );
  }

  return (
    <View style={styles.menu} accessibilityLabel={fr.post.options}>
      <SheetRow
        icon={LinkIcon}
        label={copied === 'yes' ? fr.post.linkCopied : fr.post.copyLink}
        color={colors.text}
        onPress={() => void copyLink()}
      />
      {copied === 'failed' ? (
        <View style={styles.panel}>
          <ErrorText message={fr.post.copyFailed} />
        </View>
      ) : null}
      <View style={[styles.rule, { backgroundColor: colors.border }]} />
      {mine ? (
        <>
          <SheetRow icon={EcrireIcon} label={editLabel} color={colors.text} onPress={() => setStep('edit')} />
          <View style={[styles.rule, { backgroundColor: colors.border }]} />
          <SheetRow
            icon={TrashIcon}
            label={fr.post.deleteAction}
            color={colors.accent}
            onPress={() => setStep('delete')}
          />
        </>
      ) : (
        <SheetRow
          icon={SignalerIcon}
          label={fr.post.report}
          color={colors.accent}
          onPress={() => setStep('report')}
        />
      )}
    </View>
  );
}

/** Deux maillons de chaîne au trait, de la même épaisseur que les icônes du kit. */
function LinkIcon({ size = 24, color }: IconProps) {
  return (
    <Svg width={size} height={size} viewBox="0 0 64 64" fill="none">
      <Path
        d="M28 36 C24 32 24 26 28 22 L36 14 C40 10 46 10 50 14 C54 18 54 24 50 28 L46 32 M36 28 C40 32 40 38 36 42 L28 50 C24 54 18 54 14 50 C10 46 10 40 14 36 L18 32"
        stroke={color}
        strokeWidth={5.5}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </Svg>
  );
}

/** Une corbeille au trait, de la même épaisseur que les icônes du kit. */
function TrashIcon({ size = 24, color }: IconProps) {
  return (
    <Svg width={size} height={size} viewBox="0 0 64 64" fill="none">
      <Path
        d="M11 17 L53 17 M25 17 L25 10 L39 10 L39 17 M16 17 L19 54 L45 54 L48 17 M27 27 L28 44 M37 27 L36 44"
        stroke={color}
        strokeWidth={5.5}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </Svg>
  );
}

const styles = StyleSheet.create({
  menu: { paddingBottom: space[2] },
  rule: { height: StyleSheet.hairlineWidth, marginHorizontal: space[5] },
  panel: { gap: space[3], paddingHorizontal: space[4], paddingBottom: space[2] },
});
