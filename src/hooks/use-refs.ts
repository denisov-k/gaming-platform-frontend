import { useCallback } from 'react';
import refsApi, { createLink as create, getReferralsInfo as getRefs, type CreateLinkPayload, LinkType, type GetReferralsParams } from '@/services/Refs';
export function useReferals() {
  const collect = useCallback(() => refsApi.collect(), []);
  const getReferrals = useCallback((params?: GetReferralsParams) => refsApi.getReferrals(params), []);
  const getReferralsInfo = useCallback(() => getRefs(), []);
  const getLinks = useCallback((type?: LinkType) => refsApi.getLinks(type), []);
  const createLink = useCallback((payload: CreateLinkPayload) => create(payload), []);

  return { collect, getReferrals, getReferralsInfo, getLinks, createLink, LinkType };
}

export default useReferals;
