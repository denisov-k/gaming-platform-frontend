import { FC, useMemo, useState, useEffect, useCallback } from 'react';
import { cn } from "@/lib/utils";

import { useTranslation } from "react-i18next";
import { collect, getReferrals, getReferralsInfo, ReferralRow } from "@/services/Refs.ts";
import { ShadowContainer } from "@/ui/shadow-container";
import { useAuth } from "@/hooks/use-auth";
import {
  appAccentTextClass,
  appEmptyStateClass,
  appKickerClass,
  appPrimaryButtonClassName,
  appSectionClass,
  appStatusSuccessClass,
  appSubtitleClass,
  appStatusWarningClass,
  appTableHeaderClass,
  appTableRowClass,
  appTitleClass,
} from "@/ui/app-styles";

interface FriendRow {
  id: string | number;
  name: string;
  earnings: number;
}

export const InviteStats: FC = () => {
  const { t } = useTranslation();
  const { checkAuth } = useAuth();

  const [uncollectedTotal, setUncollectedTotal] = useState(0);
  const [lastCollection, setLastCollection] = useState('-');
  const [isCollecting, setIsCollecting] = useState(false);
  const [message, setMessage] = useState('');
  const [messageTone, setMessageTone] = useState<'success' | 'warning'>('warning');

  const date = useMemo(() => new Date().toLocaleTimeString(), []);

  const [friendsList, setFriendsList] = useState<FriendRow[]>([]);

  const loadFriends = useCallback(() => {
    getReferrals().then((list: ReferralRow[]) => {
      setFriendsList(list.map((friend) => ({
        id: friend.id,
        name: friend.name,
        earnings: friend.earnings,
      })));
      setMessage('');
    }).catch((error) => {
      console.error('Failed to load referrals:', error);
      setFriendsList([]);
      setMessage(t('frens.rewards.messages.load_referrals_failed'));
      setMessageTone('warning');
    });
  }, [t]);

  const loadStats = useCallback(() => {
    getReferralsInfo().then((stats) => {
      setUncollectedTotal(Number(stats.uncollectedTotal || 0));
      setLastCollection(stats.lastCollection || '-');
    }).catch((error) => {
      console.error('Failed to load referral stats:', error);
      setUncollectedTotal(0);
      setLastCollection('-');
      setMessage(t('frens.rewards.messages.load_stats_failed'));
      setMessageTone('warning');
    });
  }, [t]);

  useEffect(() => {
    loadFriends();
  }, [loadFriends]);

  useEffect(() => {
    loadStats();
  }, [loadStats]);

  const handleCollect = async () => {
    try {
      setIsCollecting(true);
      await collect();
      await checkAuth();
      loadFriends();
      loadStats();
      setMessage(t('frens.rewards.messages.collect_success'));
      setMessageTone('success');
    } catch (error) {
      console.error('Failed to collect rewards:', error);
      setMessage(t('frens.rewards.messages.collect_failed'));
      setMessageTone('warning');
    } finally {
      setIsCollecting(false);
    }
  };

  return (
    <ShadowContainer>
      <div id="frens-collecting" className={appSectionClass}>
        <div className="flex flex-col gap-1">
          <span className={appKickerClass}>{t('frens.rewards.kicker')}</span>
          <span className={appTitleClass}>{ t('frens.navigation.collect') }</span>
        </div>
        <div className="border-b border-[rgba(43,48,55,0.95)] pb-2">
          <p className={appSubtitleClass}>{t('frens.rewards.subtitle')}</p>
        </div>
        <div className="flex flex-col gap-3">
          <div className={`${appTableHeaderClass} hidden md:grid md:grid-cols-[110px_minmax(0,1fr)_120px]`}>
            <div>{ t('frens.rewards.id') }</div>
            <div>{ t('frens.rewards.name') }</div>
            <div>{ t('frens.rewards.earnings') }</div>
          </div>
          {
            (friendsList.length > 0 ? friendsList.map((friend: FriendRow) => (
              <div className={`${appTableRowClass} grid gap-2 px-1.5 py-2 md:grid-cols-[110px_minmax(0,1fr)_120px] md:items-center`} key={friend.id}>
                <div className="space-y-0.5"><div className={cn(appKickerClass, "md:hidden")}>{ t('frens.rewards.id') }</div><div>{friend.id}</div></div>
                <div className="space-y-0.5"><div className={cn(appKickerClass, "md:hidden")}>{ t('frens.rewards.name') }</div><div>{friend.name}</div></div>
                <div className="space-y-0.5"><div className={cn(appKickerClass, "md:hidden")}>{ t('frens.rewards.earnings') }</div><div>{friend.earnings.toFixed(2)}</div></div>
              </div>
            )) : <span className={appEmptyStateClass}>{ t('frens.rewards.empty') }</span>)
          }
        </div>
        <div className="grid gap-1.5 border-t border-[rgba(43,48,55,0.95)] pt-2 text-sm text-[var(--color-text)]">
          <span className={appKickerClass}>{ t('frens.rewards.date') } {date}</span>
          <span>{ t('frens.rewards.last_collect') } {lastCollection}</span>
          <span className={`${appAccentTextClass} text-white`}>{ t('frens.rewards.total') } ${uncollectedTotal.toFixed(2)}</span>
        </div>
        <button className={appPrimaryButtonClassName()} disabled={isCollecting} type="button" onClick={() => void handleCollect()}>
          <span>{ isCollecting ? t('common.processing') : t('frens.rewards.collect') }</span>
        </button>
        {message ? <span className={messageTone === 'success' ? appStatusSuccessClass : appStatusWarningClass}>{message}</span> : null}
      </div>
    </ShadowContainer>
  );
};

export default InviteStats;
