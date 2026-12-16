import { useRouter } from 'expo-router';
import { useState } from 'react';
import { FlatList, StyleSheet, View } from 'react-native';

import { DecouverteIcon } from '@/brand/generated/icons';
import { Button } from '@/components/Button';
import { EmptyState } from '@/components/EmptyState';
import { ErrorText } from '@/components/ErrorText';
import { PersonRow } from '@/components/PersonRow';
import { Screen } from '@/components/Screen';
import { Text } from '@/components/Text';
import { TextField } from '@/components/TextField';
import { useSearchProfiles } from '@/features/tribe/hooks';
import { fr } from '@/i18n/fr';
import { space } from '@/theme';

export default function DiscoverScreen() {
  const router = useRouter();
  const [input, setInput] = useState('');
  const search = useSearchProfiles(input);
  const results = search.data ?? [];

  return (
    <Screen title={fr.discover.title}>
      <View style={styles.search}>
        <TextField
          label={fr.discover.searchLabel}
          placeholder={fr.discover.searchPlaceholder}
          value={input}
          onChangeText={setInput}
          autoCapitalize="none"
          autoCorrect={false}
          returnKeyType="search"
          maxLength={60}
        />
      </View>

      {!search.active ? (
        <View style={styles.start}>
          <EmptyState icon={DecouverteIcon} title={fr.discover.emptyTitle} body={fr.discover.emptyBody} />
          <Button label={fr.invite.open} variant="secondary" onPress={() => router.push('/inviter')} />
        </View>
      ) : search.waiting ? (
        <Text tone="muted" align="center" style={styles.note} accessibilityLiveRegion="polite">
          {fr.discover.searching}
        </Text>
      ) : search.isError ? (
        <View style={styles.note}>
          <ErrorText message={fr.discover.searchError} />
        </View>
      ) : results.length === 0 ? (
        <EmptyState icon={DecouverteIcon} title={fr.discover.noResultTitle} body={fr.discover.noResultBody} />
      ) : (
        <FlatList
          data={results}
          keyExtractor={(person) => person.id}
          keyboardShouldPersistTaps="handled"
          contentContainerStyle={styles.list}
          renderItem={({ item }) => (
            <PersonRow
              person={item}
              onPress={() => router.push({ pathname: '/personne/[id]', params: { id: item.id } })}
            />
          )}
        />
      )}
    </Screen>
  );
}

const styles = StyleSheet.create({
  search: { paddingHorizontal: space[5], paddingTop: space[2] },
  start: { flex: 1, paddingHorizontal: space[5], paddingBottom: space[6], gap: space[4] },
  note: { paddingHorizontal: space[5], paddingTop: space[6] },
  list: { paddingHorizontal: space[5], paddingTop: space[3], paddingBottom: space[8] },
});
