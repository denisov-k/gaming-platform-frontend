import * as React from 'react';
import { InviteRakeback } from '../InviteRakeback';
import { InvitedPlayers } from '../InvitedPlayers';
// import DynamicTable from '@/components/ui/table';
// import { CustomAccordion } from '@/components/ui/custom-accordion';
import useReferals from '@/hooks/use-refs';

interface ReferralItem {
  id: number;
  rakeback: number;
  type: string;
  reusable: boolean;
  activations: number;
  status?: string;
  date?: string;
}

export const InvitePlayers: React.FC = () => {
  const { getReferrals, getLinks, LinkType } = useReferals();
  const [links, setLinks] = React.useState<Array<{ id?: number; rakeback?: number; reusable?: boolean }>>([]);
  const [, /* referrals */ setReferrals] = React.useState<ReferralItem[]>([]);
  const [, /* loading */ setLoading] = React.useState(false);

  const load = React.useCallback(async () => {
    setLoading(true);
    try {
      // fetch player links
      try {
        const linksRes = await getLinks(LinkType.Player);
        const rawLinks = (linksRes as any)?.data ?? linksRes; // eslint-disable-line @typescript-eslint/no-explicit-any
        if (Array.isArray(rawLinks)) {
          setLinks(rawLinks);
        }
      } catch (e) { console.error('player links load error', e); }
  const refsRes = await getReferrals();
      const raw = (refsRes as any)?.data ?? refsRes; // eslint-disable-line @typescript-eslint/no-explicit-any
      if (Array.isArray(raw)) setReferrals(raw);
    } catch (e) {
      console.error('load player links error', e);
    } finally {
      setLoading(false);
    }
  }, [getReferrals, getLinks, LinkType]);

  React.useEffect(() => {
    load();
  }, [load]);

  // If later need player links: await getLinks('player')
  // const tableData = React.useMemo(
  //   () =>
  //     referrals
  //       .filter((r) => r.type === 'player')
  //       .map((r) => ({
  //         RB: `${r.rakeback}%`,
  //         Status: r.status || (r.activations > 0 ? 'Activated' : 'Pending'),
  //         ID: r.id,
  //         Date: r.date || '',
  //       })),
  //   [referrals]
  // );

  return (
    <div className='flex flex-col items-center justify-center'>
      <div className='flex flex-col items-center gap-1 w-[255px] p-1.5 mt-2'>
        <p className='text-white w-[215px] text-xs align-center text-center'>You have 60% of the commission Create a referral link for a player:</p>
      </div>
      <InviteRakeback onCreated={load} />
      {links.length > 0 && (
        <div className='mt-6'>
          <InvitedPlayers linkObjects={links.map(l => ({ id: l.id, rk: l.rakeback !== undefined ? `${l.rakeback}%` : '', reusable: !!l.reusable }))} />
        </div>
      )}
      {/* <CustomAccordion title='Your Friends' className='my-8'>
        <DynamicTable data={tableData} hasHeader columns={['RB', 'Status', 'ID', 'Date']} />
        {loading && <div className='text-xs text-white mt-2'>Loading...</div>}
      </CustomAccordion> */}
    </div>
  );
};
