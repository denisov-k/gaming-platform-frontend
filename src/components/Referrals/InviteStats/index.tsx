import React from 'react';
import { GreenButton } from '@/components/ui/green-button';
import { CustomAccordion } from '@/components/ui/custom-accordion';
import DynamicTable from '@/components/ui/table';
import { formatDate } from '@/utils/formatDate';
import useCollectProfit from '@/hooks/use-collect-profit';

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
  const { handleCollect, loading } = useCollectProfit();
  const totalEarnings = mockData
    .reduce((total, item) => {
      const earnings = parseFloat(item.earnings.replace('$', '').replace(',', ''));
      return total + earnings;
    }, 0)
    .toFixed(2);

  const updatedDate = formatDate(new Date());
  const lastCollectionDate = formatDate(new Date(Date.now() - 2 * 24 * 60 * 60 * 1000));

  return (
    <>
      <CustomAccordion title='Your Friends'>
        <DynamicTable data={mockData} columns={['id', 'name', 'earnings']} />
      </CustomAccordion>
      <div className='my-6 text-xs text-white flex flex-col items-center justify-center'>
        <p className='text-center'>Updated {updatedDate}</p>
        <p className='text-center'>Last collection: {lastCollectionDate}</p>
        <p className='text-center'>
          <span className='text-gradient font-bold'>Total: ${totalEarnings}</span>
        </p>
      </div>
      <GreenButton className='mx-auto mt-4' onClick={handleCollect} disabled={loading}>
        <span className='text-gradient-green font-bold'>{loading ? 'COLLECTING...' : 'COLLECT PROFIT'}</span>
      </GreenButton>
    </>
  );
};

export default InviteStats;
