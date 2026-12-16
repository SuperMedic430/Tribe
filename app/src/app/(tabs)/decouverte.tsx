import { DecouverteIcon } from '@/brand/generated/icons';
import { EmptyState } from '@/components/EmptyState';
import { Screen } from '@/components/Screen';
import { fr } from '@/i18n/fr';

export default function DiscoverScreen() {
  return (
    <Screen title={fr.discover.title}>
      <EmptyState icon={DecouverteIcon} title={fr.discover.emptyTitle} body={fr.discover.emptyBody} />
    </Screen>
  );
}
