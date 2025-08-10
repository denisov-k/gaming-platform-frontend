import ServiceTransport from './Transport';
import type { AxiosResponse } from 'axios';

export type CollectResponse = Record<string, unknown>;
export type ReferralsResponse = Record<string, unknown>;
export type LinksResponse = Record<string, unknown>;
export enum LinkType {
  Agent = 'agent',
  Player = 'player',
}
export interface CreateLinkPayload {
  reusable: boolean;
  rakeback: number;
  commission: number;
  type: LinkType;
}
export type CreateLinkResponse = Record<string, unknown>;
const transport = new ServiceTransport();
async function callApi<T>(label: string, fn: () => Promise<AxiosResponse<T> | T>): Promise<AxiosResponse<T> | T> {
  try {
    const res = await fn();
    console.log(`${label} response:`, res);
    return res;
  } catch (err) {
    console.error(`${label} error:`, err);
    throw err;
  }
}
export const collect = () => callApi<CollectResponse>('POST /refs/collect', () => transport.request('/refs/collect', {}, 'post'));
export const getReferrals = () => callApi<ReferralsResponse>('GET /refs/refferals', () => transport.request('/refs/referrals'));
export const getReferralsInfo = () => callApi<ReferralsResponse>('GET /refs/info', () => transport.request('/refs/stats'));
export const getLinks = (type?: LinkType) =>
  callApi<LinksResponse>(`GET /refs/links${type ? `?type=${type}` : ''}`, () => transport.request(`/refs/links${type ? `?type=${type}` : ''}`));
export const createLink = (payload: CreateLinkPayload) => callApi<CreateLinkResponse>('POST /refs/create', () => transport.request('/refs/create', payload, 'post'));
const refsApi = { collect, getReferrals, getLinks, createLink, getReferralsInfo };
export default refsApi;
