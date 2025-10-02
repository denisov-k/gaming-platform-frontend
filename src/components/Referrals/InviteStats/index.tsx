import { FC, useMemo, useState, useCallback } from 'react';

import './index.css';

import useCollectProfit, { ReferralsInfo } from '@/hooks/use-collect-profit';
import useReferals from '@/hooks/use-refs';
import {useTranslation} from "react-i18next";

interface FriendRow {
  id: string | number;
  name: string;
  earnings: string;
}

export const InviteStats: FC = () => {
  const { t } = useTranslation();

  const { handleCollect, info } = useCollectProfit();
  const { getReferrals } = useReferals();
  const typedInfo = info as ReferralsInfo | null;
  const uncollectedTotal = typedInfo?.uncollectedTotal ?? 0;
  const lastCollection = typedInfo?.lastCollection || '-';
  const date = useMemo(() => new Date().toLocaleTimeString(), []);
  const [rows, setRows] = useState<FriendRow[]>([]);
  const [setLoadingTable] = useState(false);

  useCallback(async () => {
    setLoadingTable(true);
    try {
      const res = await getReferrals({ type: 'player' });
      setRows(res.data as FriendRow[]);
    } catch (e) {
      console.error('load player referrals error', e);
      setRows([]);
    } finally {
      setLoadingTable(false);
    }
  }, [getReferrals]);



  return (
    <div id="frens-collecting">
      <div className="table">
        <div className="header row">
          <div>{ t('frens.rewards.id') }</div>
          <div>{ t('frens.rewards.name') }</div>
          <div>{ t('frens.rewards.earnings') }</div>
        </div>
        {
          rows.map((friend: FriendRow, index: number) => (
          <div className="friend" key={index}>
            {friend.id}
          </div>
          ))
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
  );
};

export default InviteStats;
