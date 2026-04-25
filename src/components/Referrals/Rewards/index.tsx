import {FC, useMemo, useState, useEffect} from 'react';

import './index.css';

import {useTranslation} from "react-i18next";
import { collect, getReferrals, getReferralsInfo, ReferralRow } from "@/services/Refs.ts";
import {ShadowContainer} from "@/ui/shadow-container";

interface FriendRow {
  id: string | number;
  name: string;
  earnings: number;
}

export const InviteStats: FC = () => {
  const { t } = useTranslation();

  const [uncollectedTotal, setUncollectedTotal] = useState(0);
  const [lastCollection, setLastCollection] = useState('-');

  const date = useMemo(() => new Date().toLocaleTimeString(), []);

  const [friendsList, setFriendsList] = useState<FriendRow[]>([]);

  useEffect(() => {
    getReferrals().then((list: ReferralRow[]) => {
      setFriendsList(list.map((friend) => ({
        id: friend.id,
        name: friend.name,
        earnings: friend.earnings,
      })));
    }).catch((error) => {
      console.error('Failed to load referrals:', error);
      setFriendsList([]);
    })
  }, []);

  useEffect(() => {
    getReferralsInfo().then((stats) => {
      setUncollectedTotal(Number(stats.uncollectedTotal || 0));
      setLastCollection(stats.lastCollection || '-');
    }).catch((error) => {
      console.error('Failed to load referral stats:', error);
      setUncollectedTotal(0);
      setLastCollection('-');
    })
  }, []);

  const handleCollect = async () => {
    await collect();
  }

  // const [isLoading, setLoadingTable] = useState(false);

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
            friendsList.length && friendsList.map((friend: FriendRow, index: number) => (
            <div className="row" key={index}>
              <div>{friend.id}</div>
              <div>{friend.name}</div>
              <div>{friend.earnings.toFixed(2)}</div>
            </div>
            )) || <span className="empty">{ t('frens.rewards.empty') }</span>
          }
        </div>
        <div className='captions'>
          <span className='updated'>{ t('frens.rewards.date') } {date}</span>
          <span className='last-collection'>{ t('frens.rewards.last_collect') } {lastCollection}</span>
          <span className='total'>{ t('frens.rewards.total') } ${uncollectedTotal.toFixed(2)}</span>
        </div>
        <div className='button' onClick={handleCollect}>
          <span>{ t('frens.rewards.collect') }</span>
        </div>
      </div>
    </ShadowContainer>
  );
};

export default InviteStats;
