import { lazy, Suspense } from 'react';
import { Tabs, TabItem } from '@//ui/tabs/';

import { UserRole } from '@/types';
import {useTranslation} from "react-i18next";
import {useAuth} from "@/hooks/use-auth.tsx";
import { AppLoader } from '@/components/AppLoader';
// import InviteRake from '@/components/InviteRake';

const InviteFriends = lazy(() => import('../InviteFriends').then((module) => ({ default: module.InviteFriends })));
const InviteStats = lazy(() => import('../Rewards').then((module) => ({ default: module.InviteStats })));
const InviteAgents = lazy(() => import('../InviteAgents').then((module) => ({ default: module.InviteAgents })));
const InvitePlayers = lazy(() => import('../InvitePlayers').then((module) => ({ default: module.InvitePlayers })));

function ReferralsSectionFallback() {
  return <AppLoader />;
}

function lazyContent(node: React.ReactNode) {
  return (
    <Suspense fallback={<ReferralsSectionFallback />}>
      {node}
    </Suspense>
  );
}

export default function RefTabs() {
  const { t } = useTranslation();
  const { user } = useAuth();


  const tabs: TabItem[] = [
    {
      title: t('frens.navigation.invite_friends'),
      content: lazyContent(<InviteFriends />),
      icon: '',
      isAvailable: user?.role === UserRole.User
    },
    {
      title: t('frens.navigation.invite_players'),
      content: lazyContent(<InvitePlayers />),
      isAvailable: user?.role === UserRole.Agent ||
        user?.role === UserRole.SuperAgent || user?.role === UserRole.Admin
    },
    {
      title: t('frens.navigation.invite_agents'),
      content: lazyContent(<InviteAgents />),
      isAvailable: user?.role === UserRole.SuperAgent || user?.role === UserRole.Admin
    },
    {
      title: t('frens.navigation.collect'),
      content: lazyContent(<InviteStats />),
      isAvailable: true,
    }
  ];

  return (
    <div className="flex h-full min-h-0 w-full flex-1 flex-col">
      <Tabs items={tabs} defaultIndex={0} />
    </div>
  );
}
