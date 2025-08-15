import * as React from 'react';
import DynamicTable from '@/components/ui/table';
import { Input } from '@/components/ui/input';

import './index.css';
import { GreenButton } from '@/components/ui/green-button';
import useCollectProfit, { ReferralsInfo } from '@/hooks/use-collect-profit';
import useReferals from '@/hooks/use-refs';

const inputFields = [
  { label: 'From:', placeholder: '01.04.2025', type: 'date', value: '2025-07-22' },
  { label: 'To:', placeholder: '22.01.2026', type: 'date', value: '2026-03-13' },
];

export const InviteCollect: React.FC = () => {
  const { handleCollect, loading, info } = useCollectProfit();
  const { getReferrals } = useReferals();
  const typedInfo = info as ReferralsInfo | null;
  const uncollectedTotal = typedInfo?.uncollectedTotal ?? 0;
  const lastCollection = typedInfo?.lastCollection || '-';
  const date = React.useMemo(() => new Date().toLocaleTimeString(), []);

  const [rows, setRows] = React.useState<Array<{ id: string | number; name?: string; commission?: string; earnings?: string }>>([]);
  const [from] = React.useState('2025-07-22'); // replace with controlled if needed
  const [to] = React.useState('2026-03-13');
  const load = React.useCallback(async () => {
    try {
  const res = await getReferrals({ from, to, type: 'agent' });
  const hasData = (val: unknown): val is { data: unknown } => typeof val === 'object' && val !== null && 'data' in val;
  const raw = hasData(res) ? res.data : res;
      if (Array.isArray(raw)) {
        setRows(
          raw.map((r: Record<string, unknown>) => {
            const earningsVal = typeof r.earnings === 'number' ? r.earnings : parseFloat(String(r.Earnings || r.earnings || 0).toString().replace(/[$,]/g, ''));
            return {
              id: (r.id as string | number) ?? (r.ID as string | number) ?? '',
              name: (r.name as string) ?? (r.Name as string) ?? '',
              commission: (() => {
                const c = r.commission ?? r.rakeback ?? r.Commision;
                if (c === undefined || c === null || c === '') return '';
                return `${c}%`.replace('%%', '%');
              })(),
              earnings: isNaN(earningsVal) ? '' : `$${earningsVal.toFixed(2)}`,
            };
          })
        );
      }
    } catch (e) {
      console.error('load referrals (agent) error', e);
    }
  }, [getReferrals, from, to]);

  React.useEffect(() => { load(); }, [load]);
  const totalPlayers = rows.reduce((acc, r) => acc + (parseFloat(String(r.earnings).replace('$', '')) || 0), 0).toFixed(2);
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
  <DynamicTable data={rows.map(r => ({ ID: r.id, Name: r.name, Commision: r.commission, Earnings: r.earnings }))} hasHeader columns={['ID', 'Name', 'Commision', 'Earnings']} />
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
// removed mockTableData (now dynamic)
