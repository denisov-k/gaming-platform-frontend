import { Tabs, TabItem } from '@//ui/tabs/';

import { InviteFriends } from '../InviteFriends';
import { InviteStats } from '../Rewards';
import { InviteAgents } from '../InviteAgents';
import { InvitePlayers } from '../InvitePlayers';

import { UserRole } from '@/types';
import {useTranslation} from "react-i18next";
import {useAuth} from "@/hooks/use-auth.tsx";
// import InviteRake from '@/components/InviteRake';

export default function RefTabs() {
  const { t } = useTranslation();
  const { user } = useAuth();


  const tabs: TabItem[] = [
    {
      title: t('frens.navigation.invite_friends'),
      content: <InviteFriends />,
      icon: '',
      isAvailable: user?.role === UserRole.User
    },
    {
      title: t('frens.navigation.invite_players'),
      content: <InvitePlayers />,
      isAvailable: user?.role === UserRole.Agent ||
        user?.role === UserRole.SuperAgent || user?.role === UserRole.Admin
    },
    {
      title: t('frens.navigation.invite_agents'),
      content: <InviteAgents />,
      isAvailable: user?.role === UserRole.SuperAgent || user?.role === UserRole.Admin
    },
    {
      title: t('frens.navigation.collect'),
      content: <InviteStats />,
      isAvailable: true,
    }
  ];

  return (
    <Tabs items={tabs} defaultIndex={0} />
  );
}
