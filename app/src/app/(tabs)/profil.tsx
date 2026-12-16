import { MoiIcon } from '@/brand/generated/icons';
import { EmptyState } from '@/components/EmptyState';
import { Screen } from '@/components/Screen';
import { fr } from '@/i18n/fr';

export default function ProfileScreen() {
  return (
    <Screen title={fr.profile.title}>
      <EmptyState icon={MoiIcon} title={fr.profile.emptyTitle} body={fr.profile.emptyBody} />
    </Screen>
  );
}
