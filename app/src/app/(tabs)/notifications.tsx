import { JaimeIcon } from '@/brand/generated/icons';
import { EmptyState } from '@/components/EmptyState';
import { Screen } from '@/components/Screen';
import { fr } from '@/i18n/fr';

export default function NotificationsScreen() {
  return (
    <Screen title={fr.notifications.title}>
      <EmptyState icon={JaimeIcon} title={fr.notifications.emptyTitle} body={fr.notifications.emptyBody} />
    </Screen>
  );
}
