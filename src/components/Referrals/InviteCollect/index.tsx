import * as React from 'react';
import DynamicTable from '@/components/ui/table';
import { Input } from '@/components/ui/input';

import './index.css';
import { GreenButton } from '@/components/ui/green-button';
import useCollectProfit, { ReferralsInfo } from '@/hooks/use-collect-profit';

const inputFields = [
  { label: 'From:', placeholder: '01.04.2025', type: 'date', value: '2025-07-22' },
  { label: 'To:', placeholder: '22.01.2026', type: 'date', value: '2026-03-13' },
];

export const InviteCollect: React.FC = () => {
  const totalPlayers = mockTableData.reduce((acc, player) => acc + parseFloat(player.Earnings.replace('$', '')), 0).toFixed(2);
  const { handleCollect, loading, info } = useCollectProfit();
  const typedInfo = info as ReferralsInfo | null;
  const uncollectedTotal = typedInfo?.uncollectedTotal ?? 0;
  const lastCollection = typedInfo?.lastCollection || '-';
  const date = React.useMemo(() => new Date().toLocaleTimeString(), []);
  return (
    <div className='flex flex-col items-center gap-4'>
      <div className='flex items-center gap-2'>
        {inputFields.map((field, index) => (
          <React.Fragment key={index}>
            <span className='text-white'>{field.label}</span>
            <Input type={field.type} placeholder={field.placeholder} defaultValue={field.value} readOnly className='bg-white font-semibold px-1 text-[13px] w-[95px] h-[25px]' />
          </React.Fragment>
        ))}
      </div>
      <DynamicTable data={mockTableData} hasHeader columns={['ID', 'Name', 'Commision', 'Earnings']} />
      <div className='text-white text-center mt-4 text-[13px]'>
        <p className='font-bold'>Total players: ${totalPlayers}</p>
        <p className='mt-[26px]'>Income from players: $450.50</p>
        <p>Last collection: {lastCollection ?? '...'}</p>
        <p>Updated: {date}</p>
        <p className='text-gradient font-bold'>Total: ${uncollectedTotal.toFixed(2)}</p>
      </div>
      <GreenButton className='font-bold py-2 px-4 rounded mt-[26px] disabled:opacity-50' disabled={loading} onClick={handleCollect}>
        <span className='text-gradient-green'>{loading ? 'COLLECTING...' : 'COLLECT PROFIT'}</span>
      </GreenButton>
    </div>
  );
};

export default InviteCollect;
const mockTableData = [
  {
    ID: '000438',
    Name: 'Sam',
    Commision: '15%',
    Earnings: '$55.45',
  },
  {
    ID: '000438',
    Name: 'Sam',
    Commision: '15%',
    Earnings: '$55.45',
  },
  {
    ID: '000438',
    Name: 'Sam',
    Commision: '15%',
    Earnings: '$55.45',
  },
  {
    ID: '000438',
    Name: 'Sam',
    Commision: '15%',
    Earnings: '$55.45',
  },
];
