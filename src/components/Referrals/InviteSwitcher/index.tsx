import { Tabs, TabItem } from '@//ui/tabs/';
import { InviteClipboard } from '../InviteFriends';
import { InviteStats } from '../InviteStats';
import { InvitePlayers } from '../InvitePlayers';
import InviteCollect from '../InviteCollect';
import InviteAgents from '../InviteAgents';
import InviteAgentsCollect from '../InviteAgentsCollect';
import { useAuth } from '@/hooks/use-auth';
import { UserRole } from '@/types';
import {useTranslation} from "react-i18next";
// import InviteRake from '@/components/InviteRake';

export default function InviteSwitcher() {
  const { t } = useTranslation();

  const { user } = useAuth();

  const allTabs: TabItem[] = [
    {
      title: t('frens.navigation.invite_friends'),
      content: <InviteClipboard id={user?.id || null} />,
      icon: ''
    },
    {
      title: t('frens.navigation.collect'),
      content: <InviteStats />,
    },
    {
      title: t('frens.navigation.collect'),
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
        return allTabs.slice(2, 3);
      case UserRole.SuperAgent:
        return allTabs.slice(3, 6);
      case UserRole.Admin:
        return allTabs.slice(3, 6);
      default:
        return [];
    }
  })();

  return (
    <Tabs items={tabs} defaultIndex={0} />
  );
}
