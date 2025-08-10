import React from 'react';
import { GreenButton } from '@/components/ui/green-button';
import { CustomAccordion } from '@/components/ui/custom-accordion';
import DynamicTable from '@/components/ui/table';
import useCollectProfit, { ReferralsInfo } from '@/hooks/use-collect-profit';

const mockData = [
  { id: '0041', name: 'Петр', earnings: '$1.504' },
  { id: '0042', name: 'Рыбак', earnings: '$1.504' },
  { id: '0043', name: 'Иван', earnings: '$0.00' },
  { id: '0044', name: 'Гиена', earnings: '$1.504' },
  { id: '0045', name: 'Стена', earnings: '$1.504' },
  { id: '0046', name: 'Нанаа', earnings: '$1.504' },
  { id: '0047', name: 'Лана', earnings: '$1.504' },
  { id: '0048', name: 'Лена', earnings: '$1.504' },
];

export const InviteStats: React.FC = () => {
  const { handleCollect, loading, info, infoLoading } = useCollectProfit();
  const typedInfo = info as ReferralsInfo | null;
  const uncollectedTotal = typedInfo?.uncollectedTotal ?? 0;
  const lastCollection = typedInfo?.lastCollection || '-';
  const date = React.useMemo(() => new Date().toLocaleTimeString(), []);

  return (
    <>
      <CustomAccordion title='Your Friends'>
        <DynamicTable data={mockData} columns={['id', 'name', 'earnings']} />
      </CustomAccordion>
      <div className='my-6 text-xs text-white flex flex-col items-center justify-center'>
        <p className='text-center'>Updated: {date}</p>
        <p>Last collection: {lastCollection ?? '...'}</p>
        <p className='text-center'>
          <span className='text-gradient font-bold'>Total: ${uncollectedTotal.toFixed(2)}</span>
        </p>
      </div>
      <GreenButton className='mx-auto mt-4' onClick={handleCollect} disabled={loading}>
        <span className='text-gradient-green font-bold'>{loading ? 'COLLECTING...' : 'COLLECT PROFIT'}</span>
      </GreenButton>
    </>
  );
};

export default InviteStats;
