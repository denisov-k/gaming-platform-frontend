import ServiceTransport from './Transport';

export type WithdrawalStatus = 'pending' | 'processing' | 'completed' | 'rejected';

export interface AdminWithdrawal {
  id: number;
  status: WithdrawalStatus;
  amount: number;
  created_at: string;
  method: 'ton' | 'cryptobot' | 'gift' | 'stars';
  payout_address: string | null;
  payout_asset: string | null;
  gift_name: string | null;
  gift_emoji: string | null;
  // 'market' | 'stock' | 'store' for gifts.
  gift_source: string | null;
  // A prize of the weekly draw: paid by the platform, rejecting returns nothing.
  prize?: boolean;
  // Market gifts: the cheapest listing at the request and the most the
  // purchase may cost on approval (Stars); what was delivered.
  market_floor_stars: number | null;
  market_max_stars: number | null;
  payout_source: 'stock' | 'market' | null;
  payout_gift_name: string | null;
  payout_stars: number | null;
  // Stars withdrawals: how many, and to which @username.
  stars?: number | null;
  stars_username?: string | null;
  payout_amount: number | null;
  payout_currency: string | null;
  payout_error: string | null;
  payout_uncertain: boolean;
  payout_attempts: number;
  user: {
    id: number;
    name: string | null;
    email: string | null;
    telegram_id: number | null;
    balance: number;
  } | null;
}

export interface AdminWithdrawalsResponse {
  counts: Partial<Record<WithdrawalStatus, number>>;
  items: AdminWithdrawal[];
}

export interface PayoutCheck {
  id: number;
  status: WithdrawalStatus;
  method: string;
  payout_error: string | null;
  payout_uncertain: boolean;
  // TON only: whether the payout is on chain; null for the other methods.
  found: boolean | null;
  payout: { hash: string; at: string | null } | null;
}

// Accounts created in the period, by the source tag of the link they came from.
export interface TrafficTotals {
  signups: number;
  // Made at least one real bet.
  players: number;
  depositors: number;
  deposit_percent: number;
  deposits: number;
  deposited: number;
  withdrawn: number;
  net_deposits: number;
  wagered: number;
  // Bets minus wins and refunds.
  game_revenue: number;
  deposited_per_signup?: number;
}

export interface TrafficSourceRow extends TrafficTotals {
  // The tag, or "(referral)" / "(none)" for accounts without one.
  source: string;
  average_deposit_per_depositor: number;
  deposited_per_signup: number;
}

export interface TrafficReport {
  since: string;
  days: number;
  total: TrafficTotals;
  sources: TrafficSourceRow[];
}

// Gift deposits and withdrawals through Telegram's market.
export interface MarketCollection {
  gift_id: string;
  title: string;
  // Accepted on deposit and given out on withdrawal (one switch for both).
  enabled: boolean;
  deposit_enabled: boolean;
  withdraw_enabled: boolean;
  max_stars: number | null;
  // The cheapest listing of all (often TON only): deposits are credited by it.
  floor_stars: number | null;
  // The cheapest listing payable in Stars: withdrawals are priced by it.
  buy_stars: number | null;
  listings: number | null;
  floor_at: string | null;
  // In balance units, at the current floor.
  deposit_credit: number | null;
  withdraw_price: number | null;
}

export type MarketGiftStatus = 'credited' | 'held' | 'reserved' | 'sent' | 'gone';

export interface MarketGift {
  id: number;
  slug: string;
  link: string;
  title: string;
  status: MarketGiftStatus;
  hold_reason: string | null;
  from_telegram_id: number | null;
  user_id: number | null;
  credit_amount: number | null;
  received_at: string;
}

export interface GiftMarketStatus {
  enabled: boolean;
  account: { id: number; username: string | null; name: string } | null;
  stars: number | null;
  error: string | null;
  rates: {
    stars_buy_usd: number;
    stars_sell_usd: number;
    withdraw_markup_percent: number;
    deposit_discount_percent: number;
    price_tolerance_percent: number;
  };
  collections: MarketCollection[];
  gifts: MarketGift[];
}

const transport = new ServiceTransport();

const giftMarketStatus = async (): Promise<GiftMarketStatus> =>
  transport.request('/admin/gift-market').then((res) => res.data);

const refreshMarketFloors = async (): Promise<GiftMarketStatus> =>
  transport.request('/admin/gift-market/floors/refresh', {}, 'post').then((res) => res.data);

const creditMarketGift = async (id: number): Promise<GiftMarketStatus> =>
  transport.request('/admin/gift-market/gifts/credit', { id }, 'post').then((res) => res.data);

const trafficStats = async (days: number): Promise<TrafficReport> =>
  transport.request('/admin/traffic-stats', { days }).then((res) => res.data);

// Product analytics (backend services/Analytics).
export interface AnalyticsReport {
  days: number;
  generated_at: string;
  activity: {
    dau: number;
    wau: number;
    mau: number;
    // DAU / MAU, %.
    stickiness: number;
    daily: Array<{ day: string; dau: number; signups: number }>;
  };
  retention: {
    day1: number;
    day7: number;
    cohorts: Array<{ week: string; size: number; w1: number; w2: number; w3: number; w4: number }>;
  };
  funnel: Array<{ step: string; users: number; percent: number }>;
  money: {
    daily: Array<{ day: string; deposited: number; depositors: number; withdrawn: number; wagered: number; game_revenue: number; prizes: number }>;
    totals: { deposited: number; withdrawn: number; wagered: number; game_revenue: number; prizes: number };
  };
  bot: Array<{ key: string; delivered: number; refused: number; opened: number; open_rate: number }>;
  events: Array<{ name: string; source: string; count: number; users: number }>;
}

const analytics = async (days: number): Promise<AnalyticsReport> =>
  transport.request('/admin/analytics', { days }).then((res) => res.data);

// Stars for the gift market account (backend services/StarsTreasury).
export interface StarsTopup {
  id: number;
  stars: number;
  recipient: string;
  status: 'quoted' | 'paying' | 'success' | 'failed' | 'unknown' | 'expired';
  ton_cost: number | null;
  ton_per_star: number | null;
  usdt_cost: number | null;
  usdt_per_star: number | null;
  commission_ton: number | null;
  provider: 'fragment-api' | 'fragment-stars-api';
  fee_percent: number | null;
  valid_until: string | null;
  provider_order_id: string | null;
  tx_hash: string | null;
  stars_before: number | null;
  stars_after: number | null;
  error: string | null;
  created_at: string;
  paid_at: string | null;
}

export interface StarsTreasuryStatus {
  enabled: boolean;
  provider: 'fragment-api' | 'fragment-stars-api';
  blocker: string | null;
  wallet: { version: string; address: string | null; balance_ton: number | null; balance_usdt: number | null; watched: Array<{ version: string; address: string }> };
  // The separate wallet Fragment Stars API pays from.
  payer: { version: string; address: string; balance_ton: number | null; balance_usdt: number | null } | null;
  recipient: string | null;
  stars: number | null;
  needed: { stars: number; requests: number };
  limits: { maxTonPerOrder: number; maxTonPerDay: number; maxFeePercent: number; maxTonPerStar: number; minStars: number; maxStars: number };
  spent_today_ton: number;
  topups: StarsTopup[];
}

const starsStatus = async (): Promise<StarsTreasuryStatus> =>
  transport.request('/admin/stars').then((res) => res.data);
const starsQuote = async (stars: number): Promise<StarsTopup> =>
  transport.request('/admin/stars/quote', { stars }, 'post').then((res) => res.data);
const starsPay = async (id: number): Promise<StarsTopup> =>
  transport.request('/admin/stars/pay', { id }, 'post').then((res) => res.data);
const starsRefresh = async (id: number): Promise<StarsTopup> =>
  transport.request('/admin/stars/refresh', { id }, 'post').then((res) => res.data);

const listWithdrawals = async (status: WithdrawalStatus): Promise<AdminWithdrawalsResponse> =>
  transport.request('/admin/withdrawals', { status, limit: 200 }).then((res) => res.data);

const approve = async (id: number) =>
  transport.request('/admin/transactions/execute', { id }, 'post').then((res) => res.data);

const reject = async (id: number) =>
  transport.request('/admin/transactions/reject', { id }, 'post').then((res) => res.data);

const check = async (id: number): Promise<PayoutCheck> =>
  transport.request('/admin/transactions/check', { id }, 'post').then((res) => res.data);

const resolve = async (id: number, outcome: 'sent' | 'not_sent') =>
  transport.request('/admin/transactions/resolve', { id, outcome }, 'post').then((res) => res.data);

export default {
  listWithdrawals,
  approve,
  reject,
  check,
  resolve,
  trafficStats,
  analytics,
  starsStatus,
  starsQuote,
  starsPay,
  starsRefresh,
  giftMarketStatus,
  refreshMarketFloors,
  creditMarketGift,
};
