import ServiceTransport from './Transport';

const transport = new ServiceTransport();

// The weekly prize draw for inviting friends (backend services/Raffle).
export interface RaffleOverview {
  enabled: boolean;
  draw_at?: string;
  prize?: { name: string; image: string; value_usd: number | null } | null;
  min_tickets?: number;
  friend_min_wager?: number;
  total_tickets?: number;
  my_tickets?: number;
  // Friends invited this round who do not bring a ticket yet.
  my_pending_friends?: number;
  // The prize and tickets of a week without a draw moved to this one.
  rolled_over?: boolean;
  last?: {
    draw_at: string;
    status: 'drawn' | 'rolled_over';
    total_tickets: number | null;
    prize_name: string | null;
    winner_name: string | null;
    you_won: boolean;
  } | null;
  my_wins?: number;
}

const getRaffle = async (): Promise<RaffleOverview> =>
  transport.request('/promo/raffle').then((res) => res.data);

// The box of the day (backend controllers/DailyBox).
export interface DailyBoxPrize {
  // "money": value in balance units, credited at once.
  type: string;
  value: number;
}

export interface DailyBoxState {
  enabled: boolean;
  // Today's box is still closed.
  available: boolean;
  // When the next day begins.
  next_at: string;
  // Only for players the bot may write to.
  require_bot: boolean;
  // A money prize has to be bet this many times before a withdrawal.
  wager_multiplier: number;
  last: (DailyBoxPrize & { day: string }) | null;
  // What may be inside, with the chance of each in percent.
  prizes: Array<DailyBoxPrize & { chance: number }>;
}

const getDailyBox = async (): Promise<DailyBoxState> =>
  transport.request('/promo/daily-box').then((res) => res.data);

const openDailyBox = async (): Promise<DailyBoxState & { prize: DailyBoxPrize }> =>
  transport.request('/promo/daily-box/open', {}, 'post').then((res) => res.data);

const promoService = { getRaffle, getDailyBox, openDailyBox };

export default promoService;
