import { useCallback } from 'react';
import refsApi, { createLink as create, type CreateLinkPayload, LinkType } from '@/services/Refs';
export function useReferals() {
  const collect = useCallback(() => refsApi.collect(), []);
  const getReferrals = useCallback(() => refsApi.getReferrals(), []);
  const getLinks = useCallback((type?: LinkType) => refsApi.getLinks(type), []);
  const createLink = useCallback((payload: CreateLinkPayload) => create(payload), []);

  return { collect, getReferrals, getLinks, createLink, LinkType };
}

export default useReferals;
