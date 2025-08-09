import { Tabs, TabItem } from '@/components/ui/tabs';
import { InviteClipboard } from '../InviteClipboard';
import { InviteStats } from '../InviteStats';
import { InvitePlayers } from '../InvitePlayers';
import InviteCollect from '../InviteCollect';
import InviteAgents from '../InviteAgents';
import InviteAgentsCollect from '../InviteAgentsCollect';
import { useAuth } from '@/hooks/use-auth';
// import InviteRake from '@/components/InviteRake';

export default function InviteSwitcher({ role }: { role: 'user' | 'agent' | 'super' }) {
  const { user } = useAuth();
  const userId = user?.id ? String(user.id) : '';
  const referralId = userId; // alias for clarity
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
    switch (role) {
      case 'user':
        return allTabs.slice(0, 2);
      case 'agent':
        return allTabs.slice(2, 4);
      case 'super':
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
