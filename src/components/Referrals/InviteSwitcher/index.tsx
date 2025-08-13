import { Tabs, TabItem } from '@/components/ui/tabs';
import { InviteClipboard } from '../InviteClipboard';
import { InviteStats } from '../InviteStats';
import { InvitePlayers } from '../InvitePlayers';
import InviteCollect from '../InviteCollect';
import InviteAgents from '../InviteAgents';
import InviteAgentsCollect from '../InviteAgentsCollect';
import { useAuth } from '@/hooks/use-auth';
import { UserRole } from '@/types';
// import InviteRake from '@/components/InviteRake';

export default function InviteSwitcher() {
  const { user } = useAuth();
  const userId = user?.id ? String(user.id) : '';
  const referralId = userId;
  const allTabs: TabItem[] = [
    {
      title: 'Invite Friend',
      content: <InviteClipboard id={referralId} />,
    },
    {
      title: 'Collect',
      content: <InviteStats />,
    },
    {
      title: 'Invite Players',
      content: <InvitePlayers />,
    },
    {
      title: 'Collect',
      content: <InviteCollect />,
    },
    {
      title: 'Invite Players',
      content: <InvitePlayers />,
    },
    {
      title: 'Invite Agents',
      content: <InviteAgents />,
    },
    {
      title: 'Collect',
      content: <InviteAgentsCollect />,
    },
  ];

  const tabs = (() => {
    switch (user?.role) {
      case UserRole.User:
        return allTabs.slice(0, 2);
      case UserRole.Agent:
        return allTabs.slice(2, 4);
      case UserRole.SuperAgent:
        return allTabs.slice(4, 7);
      default:
        return [];
    }
  })();

  return (
    <div id='invite' className='w-full'>
      <Tabs items={tabs} defaultIndex={0} className='w-full' />
    </div>
  );
}
