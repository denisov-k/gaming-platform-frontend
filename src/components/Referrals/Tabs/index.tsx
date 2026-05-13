import { lazy } from 'react';

import { UserRole } from '@/types';
import {useTranslation} from "react-i18next";
import {useAuth} from "@/hooks/use-auth.tsx";
import { AppLoader } from '@/components/AppLoader';
import { FeatureTabs, FeatureTabItem } from '@/ui/feature-tabs';
// import InviteRake from '@/components/InviteRake';

const InviteFriends = lazy(() => import('../InviteFriends').then((module) => ({ default: module.InviteFriends })));
const InviteStats = lazy(() => import('../Rewards').then((module) => ({ default: module.InviteStats })));
const InviteAgents = lazy(() => import('../InviteAgents').then((module) => ({ default: module.InviteAgents })));
const InvitePlayers = lazy(() => import('../InvitePlayers').then((module) => ({ default: module.InvitePlayers })));

function ReferralsSectionFallback() {
  return <AppLoader />;
}

export default function RefTabs() {
  const { t } = useTranslation();
  const { user } = useAuth();


  const tabs: FeatureTabItem[] = [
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
    <div className="flex h-full min-h-0 w-full flex-1 flex-col">
      <FeatureTabs items={tabs} fallback={<ReferralsSectionFallback />} defaultIndex={0} />
    </div>
  );
}
