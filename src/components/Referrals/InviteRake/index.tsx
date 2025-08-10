import React from 'react';
import { GreenButton } from '@/components/ui/green-button';
import { formatDate } from '@/utils/formatDate';
import useCollectProfit, { ReferralsInfo } from '@/hooks/use-collect-profit';

const InviteRake: React.FC = () => {
  const updatedDate = formatDate(new Date());
  const { handleCollect, loading, info } = useCollectProfit();
  const typedInfo = info as ReferralsInfo | null;
  const uncollectedTotal = typedInfo?.uncollectedTotal ?? 0;
  const lastCollection = typedInfo?.lastCollection || '-';

  return (
    <div className='flex flex-col items-center justify-center text-center text-xs text-white'>
      <button className='w-full py-3 button-golden font-bold'>
        <span className='text-gradient-dark'>Rake</span>
      </button>
      <div className='mt-4'>
        <p>Your Rakeback: 10%</p>
        <p>Current rakeback: $4,55</p>
        <p>Updated {updatedDate}</p>
        <p>Last collection: {lastCollection ?? '...'}</p>
        <p className='text-gradient font-bold'>Total: ${uncollectedTotal.toFixed(2)}</p>
      </div>
      <GreenButton className='mt-4 px-6 py-3' onClick={handleCollect} disabled={loading}>
        <span className='text-gradient-green'>COLLECT RAKE</span>
      </GreenButton>
    </div>
  );
};

export default InviteRake;
