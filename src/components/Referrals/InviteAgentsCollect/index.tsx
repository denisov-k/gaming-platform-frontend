import * as React from 'react';
import DynamicTable from '@/components/ui/table';
import { Input } from '@/components/ui/input';
import { Tabs } from '@/components/ui/tabs';
import { GreenButton } from '@/components/ui/green-button';
import useCollectProfit, { ReferralsInfo } from '@/hooks/use-collect-profit';

// import './index.css';

const inputFields = [
  { label: 'From:', placeholder: '01.04.2025', type: 'date', value: '2025-07-22' },
  { label: 'To:', placeholder: '22.01.2026', type: 'date', value: '2026-03-13' },
];

const mockTableData = [
  {
    ID: '000438',
    Name: 'Sam',
    Commision: '15%',
    Earnings: '$55.45',
    Role: 'Agent',
  },
  {
    ID: '000438',
    Name: 'Sam',
    Commision: '15%',
    Earnings: '$55.45',
    Role: 'Agent',
  },
  {
    ID: '000438',
    Name: 'Sam',
    Commision: '15%',
    Earnings: '$55.45',
    Role: 'Agent',
  },
  {
    ID: '000438',
    Name: 'Sam',
    Commision: '15%',
    Earnings: '$55.45',
    Role: 'Agent',
  },
];

const mockUserData = [
  {
    ID: '000432',
    Name: 'John',
    Role: 'Agent',
    Commision: '15%',
    Earnings: '$455.45',
  },
  {
    ID: '000435',
    Name: 'Pit',
    Role: 'Player',
    Commision: '15%',
    Earnings: '$55.45',
  },
  {
    ID: '000436',
    Name: 'Sanya',
    Role: 'Player',
    Commision: '15%',
    Earnings: '$55.45',
  },
  {
    ID: '000438',
    Name: 'Sam',
    Role: 'Player',
    Commision: '15%',
    Earnings: '$55.45',
  },
];

export const InviteAgentsCollect: React.FC = () => {
  const [currentTab, setCurrentTab] = React.useState(0);
  const { handleCollect, loading, info, infoLoading } = useCollectProfit();
  const typedInfo = info as ReferralsInfo | null;
  const uncollectedTotal = typedInfo?.uncollectedTotal ?? 0;
  const lastCollection = typedInfo?.lastCollection || '-';
  const date = React.useMemo(() => new Date().toLocaleTimeString(), []);

  const getDataForTab = () => {
    if (currentTab === 0) return mockUserData;
    if (currentTab === 1) return mockTableData;
    return [...mockUserData, ...mockTableData];
  };

  const totalPlayers = getDataForTab()
    .filter((player) => player.Role === 'Player')
    .reduce((acc, player) => acc + parseFloat(player.Earnings.replace('$', '')), 0)
    .toFixed(2);

  const totalAgents = getDataForTab()
    .filter((agent) => agent.Role === 'Agent')
    .reduce((acc, agent) => acc + parseFloat(agent.Earnings.replace('$', '')), 0)
    .toFixed(2);

  const incomeFromAgents = mockTableData
    .filter((agent) => agent.Role === 'Agent')
    .reduce((acc, agent) => acc + parseFloat(agent.Earnings.replace('$', '')), 0)
    .toFixed(2);

  const incomeFromPlayers = mockUserData
    .filter((player) => player.Role === 'Player')
    .reduce((acc, player) => acc + parseFloat(player.Earnings.replace('$', '')), 0)
    .toFixed(2);

  return (
    <div className='flex flex-col items-center gap-4'>
      <div className='flex items-center gap-2 mb-2'>
        {inputFields.map((field, index) => (
          <React.Fragment key={index}>
            <span className='text-white'>{field.label}</span>
            <Input type={field.type} placeholder={field.placeholder} defaultValue={field.value} readOnly className='bg-white font-semibold text-[13px] w-[95px] h-[25px] px-1' />
          </React.Fragment>
        ))}
      </div>
      <Tabs items={items} onClick={setCurrentTab} />
      <DynamicTable data={getDataForTab()} hasHeader columns={['ID', 'Name', 'Role', 'Commision', 'Earnings']} />
      <div className='text-white text-center mt-4 text-[14px]'>
        <p className='font-bold'>Total players: ${totalPlayers}</p>
        <p className='mt-3 font-bold'>Total agents: ${totalAgents}</p>
        <p className='mt-6'>Income from agents: ${incomeFromAgents}</p>
        <p>Income from players: ${incomeFromPlayers}</p>
        <p>Last collection: {lastCollection ?? '...'}</p>
        <p>Updated: {date}</p>
        <p className='text-gradient font-bold'>Total: ${uncollectedTotal.toFixed(2)}</p>
      </div>
      <GreenButton className='mt-4' onClick={handleCollect} disabled={loading}>
        <span className='text-gradient-green font-bold'>{loading ? 'COLLECTING...' : 'COLLECT PROFIT'}</span>
      </GreenButton>
    </div>
  );
};

export default InviteAgentsCollect;

const items = [
  { title: 'Friends', content: null },
  { title: 'Agents', content: null },
  { title: 'All', content: null },
];
