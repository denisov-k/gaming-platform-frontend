import InviteFriend from '@/components/Referrals/Tabs';
import { PageView } from '@/ui/page-view';

export default function Index() {
  return (
    <PageView id="frens-view" fullHeight>
      <InviteFriend />
    </PageView>
  );
}
