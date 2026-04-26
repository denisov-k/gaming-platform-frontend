import { FC, useMemo, useState, useEffect } from 'react';

import { useTranslation } from "react-i18next";
import { collect, getReferrals, getReferralsInfo, ReferralRow } from "@/services/Refs.ts";
import { ShadowContainer } from "@/ui/shadow-container";
import { useAuth } from "@/hooks/use-auth";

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

  const date = useMemo(() => new Date().toLocaleTimeString(), []);

  const [friendsList, setFriendsList] = useState<FriendRow[]>([]);

  const loadFriends = () => {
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
      setMessage('Failed to load referrals.');
    });
  };

  const loadStats = () => {
    getReferralsInfo().then((stats) => {
      setUncollectedTotal(Number(stats.uncollectedTotal || 0));
      setLastCollection(stats.lastCollection || '-');
    }).catch((error) => {
      console.error('Failed to load referral stats:', error);
      setUncollectedTotal(0);
      setLastCollection('-');
      setMessage('Failed to load referral stats.');
    });
  };

  useEffect(() => {
    loadFriends();
  }, []);

  useEffect(() => {
    loadStats();
  }, []);

  const handleCollect = async () => {
    try {
      setIsCollecting(true);
      await collect();
      await checkAuth();
      loadFriends();
      loadStats();
      setMessage('Rewards collected successfully.');
    } catch (error) {
      console.error('Failed to collect rewards:', error);
      setMessage('Failed to collect rewards.');
    } finally {
      setIsCollecting(false);
    }
  };

  return (
    <ShadowContainer>
      <div id="frens-collecting" className="flex flex-col gap-4 text-white">
        <div className="flex flex-col gap-3">
          <div className="hidden grid-cols-[110px_minmax(0,1fr)_120px] gap-3 rounded-2xl bg-[#06243a] px-4 py-3 text-sm font-medium text-[#9cc8de] md:grid">
            <div>{ t('frens.rewards.id') }</div>
            <div>{ t('frens.rewards.name') }</div>
            <div>{ t('frens.rewards.earnings') }</div>
          </div>
          {
            (friendsList.length > 0 ? friendsList.map((friend: FriendRow, index: number) => (
              <div className="grid gap-3 rounded-2xl bg-[#082032] p-4 md:grid-cols-[110px_minmax(0,1fr)_120px] md:items-center" key={index}>
                <div className="space-y-1"><div className="text-xs uppercase tracking-wide text-[#9cc8de] md:hidden">{ t('frens.rewards.id') }</div><div>{friend.id}</div></div>
                <div className="space-y-1"><div className="text-xs uppercase tracking-wide text-[#9cc8de] md:hidden">{ t('frens.rewards.name') }</div><div>{friend.name}</div></div>
                <div className="space-y-1"><div className="text-xs uppercase tracking-wide text-[#9cc8de] md:hidden">{ t('frens.rewards.earnings') }</div><div>{friend.earnings.toFixed(2)}</div></div>
              </div>
            )) : <span className="rounded-2xl bg-[#082032] px-4 py-6 text-center text-[#9cc8de]">{ t('frens.rewards.empty') }</span>)
          }
        </div>
        <div className='grid gap-2 rounded-2xl bg-[#06243a] px-4 py-3 text-sm text-[#d8eff9]'>
          <span className='text-[#9cc8de]'>{ t('frens.rewards.date') } {date}</span>
          <span>{ t('frens.rewards.last_collect') } {lastCollection}</span>
          <span className='font-semibold text-white'>{ t('frens.rewards.total') } ${uncollectedTotal.toFixed(2)}</span>
        </div>
        <button className='rounded-2xl bg-[#3b92bb] px-4 py-3 text-sm font-semibold text-white transition hover:bg-[#4ea5cd] disabled:cursor-not-allowed disabled:opacity-70' disabled={isCollecting} type="button" onClick={() => void handleCollect()}>
          <span>{ isCollecting ? 'Processing...' : t('frens.rewards.collect') }</span>
        </button>
        {message ? <span className='rounded-2xl bg-[#082032] px-4 py-3 text-center text-[#ffd166]'>{message}</span> : null}
      </div>
    </ShadowContainer>
  );
};

export default InviteStats;
