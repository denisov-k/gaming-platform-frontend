import React from 'react';
import { GreenButton } from '@/components/ui/green-button';
import { CustomAccordion } from '@/components/ui/custom-accordion';
import DynamicTable from '@/components/ui/table';
import useCollectProfit, { ReferralsInfo } from '@/hooks/use-collect-profit';
import useReferals from '@/hooks/use-refs';

interface FriendRow {
  id: string | number;
  name: string;
  earnings: string;
}

export const InviteStats: React.FC = () => {
  const { handleCollect, loading, info } = useCollectProfit();
  const { getReferrals } = useReferals();
  const typedInfo = info as ReferralsInfo | null;
  const uncollectedTotal = typedInfo?.uncollectedTotal ?? 0;
  const lastCollection = typedInfo?.lastCollection || '-';
  const date = React.useMemo(() => new Date().toLocaleTimeString(), []);
  const [rows, setRows] = React.useState<FriendRow[]>([]);
  const [loadingTable, setLoadingTable] = React.useState(false);

  const load = React.useCallback(async () => {
    setLoadingTable(true);
    try {
      const res = await getReferrals({ type: 'player' });
      const hasData = (v: unknown): v is { data: unknown } => typeof v === 'object' && v !== null && 'data' in v;
      const raw = hasData(res) ? (res as { data: unknown }).data : res;
      if (Array.isArray(raw)) {
        setRows(
          raw.map((r: Record<string, unknown>) => {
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
              earnings: isNaN(earningsNum) ? '$0.00' : `$${earningsNum.toFixed(2)}`,
            };
          })
        );
      } else setRows([]);
    } catch (e) {
      console.error('load player referrals error', e);
      setRows([]);
    } finally {
      setLoadingTable(false);
    }
  }, [getReferrals]);

  React.useEffect(() => {
    load();
  }, [load]);

  return (
    <>
      <CustomAccordion title='Your Friends'>
        <DynamicTable data={rows} columns={['id', 'name', 'earnings']} />
        {!loadingTable && rows.length === 0 && <div className='text-white text-xs mt-2'>No data</div>}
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
