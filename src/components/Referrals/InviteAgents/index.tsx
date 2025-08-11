import * as React from 'react';
import { InviteRakeback } from '../InviteRakeback';
import { InvitedPlayers } from '../InvitedPlayers';
import DynamicTable from '@/components/ui/table';
import { CustomAccordion } from '@/components/ui/custom-accordion';
import useReferals from '@/hooks/use-refs';

interface ApiLink {
  id: number;
  rakeback: number;
  commission: number;
  type: string;
  reusable: boolean;
  activations: number;
  status?: string;
  date?: string;
}
interface ReferralItem {
  id: number;
  rakeback: number;
  commission?: number;
  type: string;
  reusable: boolean;
  activations: number;
  status?: string;
  date?: string;
}
interface LinkCard {
  id?: number;
  rk: string;
  reusable: boolean;
  agentComission?: number;
}

export const InviteAgents: React.FC = () => {
  const { getLinks, getReferrals, LinkType } = useReferals();
  const [links, setLinks] = React.useState<ApiLink[]>([]);
  const [referrals, setReferrals] = React.useState<ReferralItem[]>([]);
  const [loading, setLoading] = React.useState(false);

  const load = React.useCallback(async () => {
    setLoading(true);
    try {
      const linksRes = await getLinks(LinkType.Agent);
      const rawLinks = (linksRes as any)?.data ?? linksRes; // eslint-disable-line @typescript-eslint/no-explicit-any
      if (Array.isArray(rawLinks)) setLinks(rawLinks);
      const refsRes = await getReferrals();
      const rawRefs = (refsRes as any)?.data ?? refsRes; // eslint-disable-line @typescript-eslint/no-explicit-any
      if (Array.isArray(rawRefs)) setReferrals(rawRefs.filter((r: any) => r?.type === 'agent')); // eslint-disable-line @typescript-eslint/no-explicit-any
    } catch (e) {
      console.error('load agent links error', e);
    } finally {
      setLoading(false);
    }
  }, [getLinks, getReferrals, LinkType]);
  console.log('links?', links);
  React.useEffect(() => {
    load();
  }, [load]);

  const cardLinks: LinkCard[] = React.useMemo(() => links.map((l) => ({ id: l.id, rk: `${l.rakeback}%`, reusable: l.reusable, agentComission: l.commission })), [links]);

  const tableData = React.useMemo(
    () =>
      referrals.map((r) => ({
        AC: r.commission !== undefined ? `${r.commission}%` : '-',
        RB: `${r.rakeback}%`,
        Status: r.status || (r.activations > 0 ? 'Activated' : 'Pending'),
        ID: r.id,
        Date: r.date || '',
      })),
    [referrals]
  );

  return (
    <div className='flex flex-col items-center justify-center'>
      <div className='flex flex-col items-center gap-1 w-[255px] p-1.5 mt-2'>
        <p className='text-white w-[215px] text-xs align-center text-center'>You have ???% of the commission Create a referral link for a player:</p>
      </div>
      <InviteRakeback isAgent onCreated={load} />
      {cardLinks.length > 0 && <InvitedPlayers key={cardLinks.length} linkObjects={cardLinks} isAgent />}
      <CustomAccordion title='Activated one-time links' className='my-8'>
        <DynamicTable data={tableData} hasHeader columns={['AC', 'RB', 'Status', 'ID', 'Date']} />
        {loading && <div className='text-xs text-white mt-2'>Loading...</div>}
      </CustomAccordion>
    </div>
  );
};

export default InviteAgents;
