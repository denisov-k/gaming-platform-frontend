import { useEffect, useState, useCallback, FC } from "react";

import { InviteRakeback } from '../InviteRakeback';
import { InvitedPlayers } from '../InvitedPlayers';
// import DynamicTable from '@//ui/table';
// import { CustomAccordion } from '@//ui/custom-accordion';
import useReferals from '@/hooks/use-refs';

import './index.css';


interface ReferralItem {
  id: number;
  rakeback: number;
  type: string;
  reusable: boolean;
  activations: number;
  status?: string;
  date?: string;
}

export const InvitePlayers: FC = () => {
  const { getReferrals, getLinks, LinkType } = useReferals();
  const [links, setLinks] = useState<Array<{ id?: number; rakeback?: number; reusable?: boolean }>>([]);
  const [, /* referrals */ setReferrals] = useState<ReferralItem[]>([]);
  const [, /* loading */ setLoading] = useState(false);

  const load = useCallback(async () => {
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

  useEffect(() => {
    load();
  }, [load]);


  return (
    <div id="invite-players">
      <p>Create a referral link for a player:</p>
      <InviteRakeback onCreated={load} />
      {links.length > 0 && (
        <InvitedPlayers linkObjects={links.map(l => ({ id: l.id, rk: l.rakeback !== undefined ? `${l.rakeback}%` : '', reusable: !!l.reusable }))} />
      )}
    </div>
  );
};
