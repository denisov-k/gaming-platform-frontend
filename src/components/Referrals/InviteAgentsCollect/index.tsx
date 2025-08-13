import * as React from 'react';
import DynamicTable from '@/components/ui/table';
import { Input } from '@/components/ui/input';
import { Tabs } from '@/components/ui/tabs';
import { GreenButton } from '@/components/ui/green-button';
import useCollectProfit, { ReferralsInfo } from '@/hooks/use-collect-profit';
import useReferals from '@/hooks/use-refs';

// Filters initial values
const DEFAULT_FROM = '2025-07-22';
const DEFAULT_TO = '2026-03-13';

export const InviteAgentsCollect: React.FC = () => {
  const [currentTab, setCurrentTab] = React.useState(0); // 0 player, 1 agent, 2 all
  const { handleCollect, loading, info } = useCollectProfit();
  const { getReferrals } = useReferals();
  const typedInfo = info as ReferralsInfo | null;
  const uncollectedTotal = typedInfo?.uncollectedTotal ?? 0;
  const lastCollection = typedInfo?.lastCollection || '-';
  const date = React.useMemo(() => new Date().toLocaleTimeString(), []);

  const [from, setFrom] = React.useState(DEFAULT_FROM);
  const [to, setTo] = React.useState(DEFAULT_TO);
  interface Row {
    id: string | number;
    name: string;
    role: string;
    commission?: string;
    earnings?: string;
  }
  const [rows, setRows] = React.useState<Row[]>([]);

  const currentType = React.useMemo(() => (currentTab === 0 ? 'player' : currentTab === 1 ? 'agent' : undefined), [currentTab]);

  const load = React.useCallback(async () => {
    try {
      const res = await getReferrals({ from, to, type: currentType });
      const hasData = (val: unknown): val is { data: unknown } => typeof val === 'object' && val !== null && 'data' in val;
      const raw = hasData(res) ? (res as { data: unknown }).data : res;
      if (Array.isArray(raw)) {
        setRows(
          raw.map((r: Record<string, unknown>) => {
            const role = String(r.role || r.Role || '').toLowerCase();
            const earningsNum =
              typeof r.earnings === 'number'
                ? r.earnings
                : parseFloat(
                    String(r.Earnings || r.earnings || '0')
                      .toString()
                      .replace(/[$,]/g, '')
                  );
            return {
              id: (r.id as string | number) ?? (r.ID as string | number) ?? '',
              name: (r.name as string) ?? (r.Name as string) ?? '',
              role: role === 'agent' ? 'Agent' : role === 'player' ? 'Player' : role,
              commission: (() => {
                const c = r.commission ?? r.rakeback ?? r.Commision;
                if (c === undefined || c === null || c === '') return '';
                return `${c}%`.replace('%%', '%');
              })(),
              earnings: isNaN(earningsNum) ? '' : `$${earningsNum.toFixed(2)}`,
            };
          })
        );
      } else setRows([]);
    } catch (e) {
      console.error('load referrals error', e);
      setRows([]);
    }
  }, [getReferrals, from, to, currentType]);

  React.useEffect(() => {
    load();
  }, [load]);

  const totalPlayers = rows
    .filter((r) => r.role === 'Player')
    .reduce((acc, r) => acc + (parseFloat(String(r.earnings).replace('$', '')) || 0), 0)
    .toFixed(2);
  const totalAgents = rows
    .filter((r) => r.role === 'Agent')
    .reduce((acc, r) => acc + (parseFloat(String(r.earnings).replace('$', '')) || 0), 0)
    .toFixed(2);
  const incomeFromAgents = totalAgents; // could differentiate if needed
  const incomeFromPlayers = totalPlayers;

  return (
    <div className='flex flex-col items-center gap-4'>
      <div className='flex items-center gap-2 mb-2'>
        <span className='text-white'>From:</span>
        <Input type='date' value={from} onChange={(e) => setFrom(e.target.value)} className='bg-white font-semibold text-[13px] w-[120px] h-[25px] px-1' />
        <span className='text-white'>To:</span>
        <Input type='date' value={to} onChange={(e) => setTo(e.target.value)} className='bg-white font-semibold text-[13px] w-[120px] h-[25px] px-1' />
      </div>
      <Tabs items={items} onClick={setCurrentTab} />
      <DynamicTable
        data={rows.map((r) => ({ ID: r.id, Name: r.name, Role: r.role, Commision: r.commission, Earnings: r.earnings }))}
        hasHeader
        columns={['ID', 'Name', 'Role', 'Commision', 'Earnings']}
      />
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
