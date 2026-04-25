import ServiceTransport from './Transport';
import { normalizeMoneyValue } from './normalizers';

export type CollectResponse = Record<string, unknown>;
export interface ReferralRow {
  id: string | number;
  name: string;
  role: number;
  rakeback: number;
  agency: number;
  earnings: number;
}
export interface ReferralLinkRow {
  id: string;
  rakeback: number;
  commission: number;
  type: string;
  reusable: boolean;
  activations: number;
  created_at: string;
}
export interface ReferralStatsResponse {
  uncollectedTotal?: number;
  lastCollection?: string;
}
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
async function callApi<T>(label: string, fn: () => Promise<T>): Promise<T> {
  try {
    const res = await fn();
    console.log(`${label} response:`, res);
    return res;
  } catch (err) {
    console.error(`${label} error:`, err);
    throw err;
  }
}
export const collect = () => callApi<CollectResponse>('POST /refs/collect', () => transport.request('/refs/collect', {}, 'post').then((res) => res.data));
export interface GetReferralsParams {
  from?: string;
  to?: string;
  type?: string;
}
export const getReferrals = (params?: GetReferralsParams) => {
  const qs = params
    ? Object.entries(params)
        .filter(([, v]) => v !== undefined && v !== null && v !== '')
        .map(([k, v]) => `${encodeURIComponent(k)}=${encodeURIComponent(String(v))}`)
        .join('&')
    : '';
  const url = `/refs/referrals${qs ? `?${qs}` : ''}`;
  return callApi<ReferralRow[]>('GET /refs/referrals', () => transport.request(url).then((res) =>
    (res.data as ReferralRow[]).map((row) => ({
      ...row,
      rakeback: normalizeMoneyValue(row.rakeback),
      agency: normalizeMoneyValue(row.agency),
      earnings: normalizeMoneyValue(row.earnings),
    }))
  ));
};
export const getReferralsInfo = () => callApi<ReferralStatsResponse>('GET /refs/info', () => transport.request('/refs/stats').then((res) => ({
  ...res.data,
  uncollectedTotal: normalizeMoneyValue(res.data?.uncollectedTotal),
})));
export const getLinks = (type?: LinkType) =>
  callApi<ReferralLinkRow[]>(`GET /refs/links${type ? `?type=${type}` : ''}`, () => transport.request(`/refs/links${type ? `?type=${type}` : ''}`).then((res) => res.data));
export const createLink = (payload: CreateLinkPayload) => callApi<CreateLinkResponse>('POST /refs/create', () => transport.request('/refs/create', payload, 'post').then((res) => res.data));
const refsApi = { collect, getReferrals, getLinks, createLink, getReferralsInfo };
export default refsApi;
