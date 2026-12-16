import { useLocalSearchParams, useRouter } from 'expo-router';
import { ScrollView, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { BackHeader } from '@/components/BackHeader';
import { Text } from '@/components/Text';
import { fr } from '@/i18n/fr';
import { legalDocuments, type LegalBlock, type LegalDocumentId } from '@/legal/generated';
import { radius, space, useTheme } from '@/theme';

const TITLES: Record<LegalDocumentId, string> = {
  confidentialite: fr.legal.privacy,
  conditions: fr.legal.terms,
};

function isDocument(value: unknown): value is LegalDocumentId {
  return typeof value === 'string' && Object.hasOwn(legalDocuments, value);
}

function Block({ block }: { block: LegalBlock }) {
  const { colors } = useTheme();
  switch (block.type) {
    case 'title':
      // Le titre du document est déjà dans l'en-tête de l'écran.
      return null;
    case 'heading':
      return (
        <Text variant="heading" accessibilityRole="header" style={styles.heading}>
          {block.text}
        </Text>
      );
    case 'bullet':
      return (
        <View style={styles.bullet}>
          <Text>•</Text>
          <Text style={styles.fill}>{block.text}</Text>
        </View>
      );
    case 'note':
      return (
        <View style={[styles.card, { backgroundColor: colors.surface, borderColor: colors.accent }]}>
          <Text>{block.text}</Text>
        </View>
      );
    case 'row':
      return (
        <View style={[styles.card, { backgroundColor: colors.surface, borderColor: colors.border }]}>
          <Text variant="bodyStrong">{block.text}</Text>
          {block.details.map((detail) => (
            <Text key={detail} tone="muted">
              {detail}
            </Text>
          ))}
        </View>
      );
    case 'p':
      return <Text>{block.text}</Text>;
  }
}

/** Politique de confidentialité et conditions : lisibles sans compte et sans réseau. */
export default function LegalScreen() {
  const router = useRouter();
  const { colors } = useTheme();
  const insets = useSafeAreaInsets();
  const params = useLocalSearchParams<{ document: string }>();
  const id = isDocument(params.document) ? params.document : null;
  const leave = () => (router.canGoBack() ? router.back() : router.replace('/'));

  return (
    <View style={[styles.root, { backgroundColor: colors.background, paddingTop: insets.top }]}>
      <BackHeader title={id ? TITLES[id] : fr.notFound.title} onBack={leave} />
      {id ? (
        <ScrollView contentContainerStyle={[styles.content, { paddingBottom: insets.bottom + space[8] }]}>
          {legalDocuments[id].map((block, index) => (
            <Block key={index} block={block} />
          ))}
        </ScrollView>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  content: { paddingHorizontal: space[5], paddingTop: space[3], gap: space[3] },
  heading: { marginTop: space[4] },
  bullet: { flexDirection: 'row', gap: space[2] },
  fill: { flex: 1 },
  card: { gap: space[1], padding: space[4], borderRadius: radius.md, borderWidth: 1 },
});
