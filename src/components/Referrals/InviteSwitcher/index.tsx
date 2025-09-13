import { Tabs, TabItem } from '@//ui/tabs/';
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

  const allTabs: TabItem[] = [
    {
      title: 'Invite Friend',
      content: <InviteClipboard id={user?.id || null} />,
      icon: ''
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
      case UserRole.Admin:
        return allTabs.slice(4, 7);
      default:
        return [];
    }
  })();

  return (
    <Tabs items={tabs} defaultIndex={0} />
  );
}
