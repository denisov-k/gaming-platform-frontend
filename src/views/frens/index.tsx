import InviteFriend from '@/components/Referrals/Tabs';
import { appPageInsetClass } from '@/ui/app-styles';

export default function Index() {

  return (
    <div id='frens-view' className={appPageInsetClass}>
      <InviteFriend></InviteFriend>
    </div>
  );
}
