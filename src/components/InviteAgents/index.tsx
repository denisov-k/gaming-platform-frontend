import * as React from 'react';
import { InviteRakeback } from '@/components/InviteRakeback';
import { InvitedPlayers } from '@/components/InvitedPlayers';
import { useRakeback } from '@/hooks/use-rakeback';
import DynamicTable from '@/components/ui/table';
import { CustomAccordion } from '@/components/ui/custom-accordion';

const mockTableData = [
  {
    friend: 'Your Friends',
    RB: '35%',
    AC: '15%',
    Status: 'Activated',
    invitePlayer: 'Invite player',
    ID: 'id000432',
    Date: '01.15.2025',
    commission: 'Comission',
  },
  {
    friend: 'Your Friends',
    RB: '25%',
    AC: '15%',
    Status: 'Rakeback',
    invitePlayer: 'Invite player',
    ID: 'id000435',
    Date: '01.16.2025',
    commission: 'License',
  },
];

export const InviteAgents: React.FC = () => {
  const { agentObjects } = useRakeback();

  return (
    <div className='flex flex-col items-center justify-center'>
      <div className='flex flex-col items-center gap-1 w-[255px] p-1.5 mt-2'>
        <p className='text-white w-[215px] text-xs align-center text-center'>You have ???% of the commission Create a referral link for a player:</p>
      </div>
      <InviteRakeback isAgent />
      <InvitedPlayers key={agentObjects.length} linkObjects={agentObjects} isAgent />
      <CustomAccordion title='Activated one-time links' className='my-8'>
        <DynamicTable data={mockTableData} hasHeader columns={['AC', 'RB', 'Status', 'ID', 'Date']} />
      </CustomAccordion>
    </div>
  );
};

export default InviteAgents;
