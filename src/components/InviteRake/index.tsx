import React from 'react';
import { GreenButton } from '@/components/ui/green-button';
import { formatDate } from '@/utils/formatDate';

const InviteRake: React.FC = () => {
  const updatedDate = formatDate(new Date());
  const lastCollectionDate = formatDate(new Date(Date.now() - 2 * 24 * 60 * 60 * 1000));

  return (
    <div className='flex flex-col items-center justify-center text-center text-xs text-white'>
      <button className='w-full py-3 button-golden font-bold'>
        <span className='text-gradient-dark'>Rake</span>
      </button>
      <div className='mt-4'>
        <p>Your Rakeback: 10%</p>
        <p>Current rakeback: $4,55</p>
        <p>Updated {updatedDate}</p>
        <p>Last collection: {lastCollectionDate}</p>
        <p className='text-gradient font-bold'>Total: $2,44</p>
      </div>
      <GreenButton className='mt-4 px-6 py-3'>
        <span className='text-gradient-green'>COLLECT RAKE</span>
      </GreenButton>
    </div>
  );
};

export default InviteRake;
