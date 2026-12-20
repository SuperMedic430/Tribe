import { Image } from 'expo-image';
import type { ReactNode } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import Svg, { Defs, LinearGradient, Path, Rect, Stop } from 'react-native-svg';

import { tokens } from '@/brand/generated/tokens';
import { fonts, space, useTheme } from '@/theme';

import { Avatar } from './Avatar';
import { GRID_SIDE } from './PostGrid';
import { Text } from './Text';

/**
 * Le haut d'un profil (le mien et celui des autres), version B choisie par JC le 20 déc. :
 * le nom et le @ en clair sur le bas de l'image de fond, la photo qui la chevauche, la bio à côté
 * de la photo. On gagne près de 90 points de hauteur avant la grille.
 */
export const PROFILE_AVATAR = 80;
export const PROFILE_COVER = 150;
const RING = 3;

/** Le texte posé sur la photo : toujours clair, sur un dégradé sombre, en clair comme en sombre. */
export const ON_COVER = tokens.color.dark.text;
const ON_COVER_MUTED = '#EADBC6';

function Pencil({ color }: { color: string }) {
  return (
    <Svg width={14} height={14} viewBox="0 0 24 24" fill="none" accessible={false}>
      <Path d="M4 20 L5 15 L16 4 L20 8 L9 19 Z" stroke={color} strokeWidth={2.6} strokeLinejoin="round" />
      <Path d="M13.5 6.5 L17.5 10.5" stroke={color} strokeWidth={2.6} strokeLinecap="round" />
    </Svg>
  );
}

/** Assombrit le bas de l'image de fond pour que le nom se lise sur n'importe quelle photo. */
export function CoverShade() {
  return (
    <Svg style={styles.shade} width="100%" height="100%" preserveAspectRatio="none" accessible={false}>
      <Defs>
        <LinearGradient id="ombre" x1="0" y1="0" x2="0" y2="1">
          <Stop offset="0" stopColor="#0A0806" stopOpacity={0} />
          <Stop offset="1" stopColor="#0A0806" stopOpacity={0.72} />
        </LinearGradient>
      </Defs>
      <Rect x="0" y="0" width="100%" height="100%" fill="url(#ombre)" />
    </Svg>
  );
}

/** Le nom et le @ en clair, en bas à gauche de l'image de fond, à droite de la photo. */
export function CoverName({
  name,
  username,
  left,
  right,
}: {
  name: string;
  username: string;
  left: number;
  right: number;
}) {
  return (
    <View style={[styles.coverName, { left, right }]} pointerEvents="none">
      <Text
        variant="title"
        accessibilityRole="header"
        numberOfLines={1}
        adjustsFontSizeToFit
        minimumFontScale={0.75}
        style={[styles.name, { color: ON_COVER }]}>
        {name}
      </Text>
      <Text numberOfLines={1} style={[styles.username, { color: ON_COVER_MUTED }]}>
        @{username}
      </Text>
    </View>
  );
}

type ProfileHeadProps = {
  coverUri?: string | null;
  coverHeight: number;
  name: string;
  username: string;
  bio?: string | null;
  avatarUri?: string | null;
  /** Mon profil : toucher la photo ouvre Modifier, avec un crayon dessus. */
  onEditAvatar?: () => void;
  editLabel?: string;
  /** Espace à garder libre à droite du nom (boutons de l'image de fond, coin d'état du Duo). */
  nameRight: number;
  /** Les boutons ronds posés sur l'image de fond. */
  coverButtons?: ReactNode;
};

export function ProfileHead({
  coverUri,
  coverHeight,
  name,
  username,
  bio,
  avatarUri,
  onEditAvatar,
  editLabel,
  nameRight,
  coverButtons,
}: ProfileHeadProps) {
  const { colors } = useTheme();
  const ringed = PROFILE_AVATAR + RING * 2;

  const photo = (
    <>
      <View style={[styles.ring, { borderColor: colors.background }]}>
        <Avatar uri={avatarUri} name={name} size={PROFILE_AVATAR} />
      </View>
      {onEditAvatar ? (
        <View style={[styles.pencil, { backgroundColor: colors.text, borderColor: colors.background }]}>
          <Pencil color={colors.background} />
        </View>
      ) : null}
    </>
  );

  return (
    <View>
      {/* Sans image de fond, un fond sombre chaud : le nom reste lisible. */}
      <View style={[styles.cover, { height: coverHeight, backgroundColor: tokens.color.dark.surface }]}>
        {coverUri ? (
          <Image
            source={{ uri: coverUri }}
            style={StyleSheet.absoluteFill}
            contentFit="cover"
            transition={200}
            cachePolicy="memory"
            accessible={false}
          />
        ) : null}
        <CoverShade />
        <CoverName
          name={name}
          username={username}
          left={GRID_SIDE + space[2] + ringed + space[3]}
          right={nameRight}
        />
        {coverButtons}
      </View>

      {/* La rangée chevauche le bas de l'image de fond : elle laisse passer les touchers vers ses boutons. */}
      <View style={[styles.row, { marginTop: -ringed / 2 }]} pointerEvents="box-none">
        {onEditAvatar ? (
          <Pressable
            onPress={onEditAvatar}
            accessibilityRole="button"
            accessibilityLabel={editLabel}
            style={{ width: ringed, height: ringed }}>
            {photo}
          </Pressable>
        ) : (
          <View style={{ width: ringed, height: ringed }}>{photo}</View>
        )}
        {bio ? (
          <Text numberOfLines={3} style={[styles.bio, { marginTop: ringed / 2 + space[1] }]}>
            {bio}
          </Text>
        ) : null}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  cover: { marginHorizontal: -GRID_SIDE, overflow: 'hidden' },
  shade: { position: 'absolute', left: 0, right: 0, bottom: 0, height: '65%' },
  coverName: { position: 'absolute', bottom: space[2] },
  name: {
    fontFamily: fonts.headingHeavy,
    fontSize: 21,
    lineHeight: 25,
    textShadowColor: 'rgba(0,0,0,0.5)',
    textShadowOffset: { width: 0, height: 1 },
    textShadowRadius: 6,
  },
  username: { fontSize: 15, lineHeight: 20 },
  row: { flexDirection: 'row', alignItems: 'flex-start', gap: space[3], paddingHorizontal: space[2] },
  ring: { borderWidth: RING, borderRadius: PROFILE_AVATAR },
  pencil: {
    position: 'absolute',
    right: -4,
    bottom: -4,
    width: 30,
    height: 30,
    borderRadius: 15,
    borderWidth: 3,
    alignItems: 'center',
    justifyContent: 'center',
  },
  bio: { flex: 1 },
});
