import { useCallback, useState, useMemo, useEffect, FC } from 'react';
import { InviteRakeback } from '../InviteRakeback';
import { InvitedPlayers } from '../InvitedPlayers';
import useReferals from '@/hooks/use-refs';

import './index.css';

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
interface LinkCard {
  id?: number;
  rk: string;
  reusable: boolean;
  agentComission?: number;
}

export const InviteAgents: FC = () => {
  const { getLinks, getReferrals, LinkType } = useReferals();
  const [links, setLinks] = useState<ApiLink[]>([]);

  const load = useCallback(async () => {
    try {
      const linksRes = await getLinks(LinkType.Agent);
      const rawLinks = (linksRes as any)?.data ?? linksRes; // eslint-disable-line @typescript-eslint/no-explicit-any
      if (Array.isArray(rawLinks)) setLinks(rawLinks);
    } catch (e) {
      console.error('load agent links error', e);
    }
  }, [getLinks, getReferrals, LinkType]);
  useEffect(() => {
    load();
  }, [load]);

  const cardLinks: LinkCard[] = useMemo(() => links.map((l) => ({ id: l.id, rk: `${l.rakeback}%`, reusable: l.reusable, agentComission: l.commission })), [links]);

  return (
    <div id="invite-agents">
      <p>Create a referral link for agent:</p>
      <InviteRakeback isAgent onCreated={load} />
      {cardLinks.length > 0 && <InvitedPlayers key={cardLinks.length} linkObjects={cardLinks} isAgent />}
    </div>
  );
};

export default InviteAgents;
