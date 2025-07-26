import { Tabs, TabItem } from '@/components/ui/tabs';
import { InviteClipboard } from '@/components/InviteClipboard';
import { InviteStats } from '@/components/InviteStats';
import { InvitePlayers } from '@/components/InvitePlayers';
import InviteCollect from '@/components/InviteCollect';
import InviteAgents from '@/components/InviteAgents';
import InviteAgentsCollect from '@/components/InviteAgentsCollect';
// import InviteRake from '@/components/InviteRake';

export default function InviteSwitcher({ role }: { role: 'user' | 'agent' | 'super' }) {
  const allTabs: TabItem[] = [
    {
      title: 'Invite Friend',
      content: <InviteClipboard id={'1233323423'} />,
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
