import { FC, useMemo, useState, useEffect } from 'react';

import './index.css';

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
      <div id="frens-collecting">
        <div className="table">
          <div className="header row">
            <div>{ t('frens.rewards.id') }</div>
            <div>{ t('frens.rewards.name') }</div>
            <div>{ t('frens.rewards.earnings') }</div>
          </div>
          {
            (friendsList.length > 0 ? friendsList.map((friend: FriendRow, index: number) => (
              <div className="row" key={index}>
                <div>{friend.id}</div>
                <div>{friend.name}</div>
                <div>{friend.earnings.toFixed(2)}</div>
              </div>
            )) : <span className="empty">{ t('frens.rewards.empty') }</span>)
          }
        </div>
        <div className='captions'>
          <span className='updated'>{ t('frens.rewards.date') } {date}</span>
          <span className='last-collection'>{ t('frens.rewards.last_collect') } {lastCollection}</span>
          <span className='total'>{ t('frens.rewards.total') } ${uncollectedTotal.toFixed(2)}</span>
        </div>
        <div className='button' onClick={() => void handleCollect()}>
          <span>{ isCollecting ? 'Processing...' : t('frens.rewards.collect') }</span>
        </div>
        {message ? <span className='empty'>{message}</span> : null}
      </div>
    </ShadowContainer>
  );
};

export default InviteStats;
