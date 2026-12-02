import ServiceTransport from './Transport';

export interface TransactionDto {
  id: number;
  type: string;
  amount: number;
  reason: string;
  status: 'pending' | 'completed' | 'rejected' | 'expired';
  reason_data?: {
    payout_address?: string | null;
    request_id?: number;
    // Withdrawals: 'ton' | 'cryptobot' | 'gift'.
    method?: string;
  };
  createdAt: string;
  executed_at: string | null;
}

export interface DepositInvoiceResponse {
  invoiceUrl: string;
  payload: string;
  balanceAmount: number;
  amount: number;
  currency: string;
}

export interface DepositQuoteResponse {
  balanceAmount: number;
  usdAmount: number;
  updatedAt: string | null;
  ratesAvailable?: boolean;
  // The share of the Crypto Bot amounts that is Crypto Pay's fee (paid by the player).
  cryptobotFeePercent?: number;
  methods: {
    stars: {
      amount: number;
      currency: string;
    };
    // Null while the backend has no usable market rates.
    wallet: {
      amount: number;
      currency: string;
    } | null;
    cryptobot: Record<string, {
      amount: number;
      currency: string;
    }> | null;
  };
  // What a first deposit of this size brings on top (backend
  // controllers/Transactions): `amount` for this sum, 0 when not available.
  first_deposit_bonus?: FirstDepositBonus;
}

export interface FirstDepositBonus {
  available: boolean;
  percent: number;
  max: number;
  // The bonus has to be bet this many times before it can be withdrawn...
  wager_multiplier: number;
  // ...by bets lost or cashed out at this multiplier or above.
  min_cashout_multiplier: number;
  amount: number;
}

export interface CryptoBotInvoiceResponse {
  transaction: TransactionDto;
  balanceAmount: number;
  paymentAmount: number;
  paymentCurrency: string;
  invoice: {
    invoice_id: number;
    pay_url?: string | null;
    mini_app_invoice_url?: string | null;
    web_app_invoice_url?: string | null;
    bot_invoice_url?: string | null;
  };
}

export interface WalletDepositResponse {
  transaction: TransactionDto;
  balanceAmount: number;
  paymentAmount: number;
  paymentCurrency: string;
  treasuryAddress: string;
  memo: string;
  expiresAt?: string;
}

export interface WalletConnectPayload {
  address: string;
  chain: number;
  publicKey: string;
  walletStateInit: string;
}

export type WithdrawMethod = 'ton' | 'cryptobot' | 'gift' | 'stars';

export type WithdrawPayload =
  | { method: 'ton'; value: number; address: string }
  | { method: 'cryptobot'; value: number }
  | { method: 'gift'; giftId: string }
  | { method: 'stars'; stars: number };

export interface WithdrawGift {
  id: string;
  emoji: string;
  // Path of the gift picture relative to the API base URL; null if none.
  image: string | null;
  // Collectibles from the platform's stock have a name ("Scared Cat #1201");
  // gifts the bot buys from Telegram have a Stars cost instead.
  name?: string;
  model?: string | null;
  // Market gifts: the backdrop's colours (CSS), to draw the gift as Telegram does.
  backdrop_colors?: { center: string | null; edge: string | null } | null;
  starCount?: number;
  upgradeStarCount?: number;
  // Price in balance units.
  price: number;
}

export interface MarketCollectionOption {
  // "market-<collection id>"
  id: string;
  name: string;
  // The cheapest model, in balance units.
  price_from: number;
  listings: number | null;
  image: string | null;
}

interface WithdrawAmountMethod {
  available: boolean;
  min: number;
  currency: string;
  // Non-binding payout preview for the requested amount; null without rates.
  estimate: number | null;
}

export interface WithdrawOptionsResponse {
  hasTelegram: boolean;
  // Still to be bet before the whole balance can be withdrawn (deposits by
  // gift are bet once first).
  wager_remaining?: number;
  // Deposited in Stars recently: can be bet, withdrawn from `until`.
  stars_hold?: { amount: number; until: string | null };
  methods: {
    ton: WithdrawAmountMethod;
    cryptobot: WithdrawAmountMethod & { configured: boolean };
    gift: {
      available: boolean;
      configured: boolean;
      gifts: WithdrawGift[];
      // Username of the account market gifts come from ("market-..." ids);
      // the player must have written to it. Null when there is none.
      market_account?: string | null;
      // Collections on Telegram's market; their models are loaded with
      // getMarketGifts when the player opens one.
      market_collections?: MarketCollectionOption[];
    };
    // Stars bought on Fragment for the player's @username.
    stars: {
      available: boolean;
      configured: boolean;
      // Null: the player has no @username in Telegram.
      username: string | null;
      min: number;
      max: number;
      usd_per_star: number;
    };
  };
}

// Deposit by gift: the account to send a collectible to, and what each
// accepted collection is credited with (balance units).
// Fast: whether the gift tab is shown and where gifts go.
export interface GiftDepositInfo {
  available: boolean;
  account: string | null;
  collections_count: number;
}

// Slower: the collectibles on the player's Telegram profile, priced by model.
export interface PlayerDepositGifts {
  gifts: PlayerGift[];
  // False when the profile could not be read.
  gifts_visible: boolean;
}

export interface PlayerGift {
  slug: string;
  title: string;
  model: string | null;
  backdrop: string | null;
  // Preview of the model, relative to the API base URL; null if none.
  image: string | null;
  // The backdrop's colours (CSS), to draw the gift as Telegram does.
  backdrop_colors: { center: string | null; edge: string | null } | null;
  // accepted: credited on arrival with `credit`; review: a moderator decides
  // (`estimate` is a rough value); not_accepted: the collection is not taken.
  status: 'accepted' | 'review' | 'not_accepted';
  credit: number | null;
  estimate: number | null;
}

const transport = new ServiceTransport();

const getDepositQuote = async (balanceAmount: number): Promise<DepositQuoteResponse> =>
  transport.request('/transactions/quote', { balanceAmount }, 'get').then((res) => res.data);

const createDepositInvoice = async (balanceAmount: number): Promise<DepositInvoiceResponse> =>
  transport.request('/transactions/deposit', { balanceAmount }, 'post').then((res) => res.data);

const createCryptoBotInvoice = async (balanceAmount: number, asset: string): Promise<CryptoBotInvoiceResponse> =>
  transport.request('/transactions/deposit/cryptobot', { balanceAmount, asset }, 'post').then((res) => res.data);

const connectWallet = async (payload: WalletConnectPayload): Promise<unknown> =>
  transport.request('/transactions/wallet/connect', payload, 'post').then((res) => res.data);

const createWalletDeposit = async (balanceAmount: number): Promise<WalletDepositResponse> =>
  transport.request('/transactions/deposit/wallet', { balanceAmount }, 'post').then((res) => res.data);

const getHistory = async (): Promise<TransactionDto[]> =>
  transport.request('/transactions/history', {}, 'get').then((res) => res.data);

const withdraw = async (payload: WithdrawPayload): Promise<unknown> =>
  transport.request('/transactions/withdraw', payload, 'post').then((res) => res.data);

const getWithdrawOptions = async (value?: number): Promise<WithdrawOptionsResponse> =>
  transport.request('/transactions/withdraw/options', value ? { value } : {}, 'get').then((res) => res.data);

const getMarketGifts = async (collectionId: string): Promise<WithdrawGift[]> =>
  transport.request('/transactions/withdraw/market-gifts', { collection: collectionId }, 'get').then((res) => res.data.gifts);

// Deposit by gift is loaded once in the background right after sign-in (see
// PreloadSections) and shared, so the gift tab has its content when opened.
const GIFT_DATA_TTL_MS = 60_000;

let giftInfoLoad: { at: number; promise: Promise<GiftDepositInfo> } | null = null;
let playerGiftsLoad: { at: number; promise: Promise<PlayerDepositGifts> } | null = null;

const getGiftDepositInfo = async (): Promise<GiftDepositInfo> => {
  if (!giftInfoLoad || Date.now() - giftInfoLoad.at > GIFT_DATA_TTL_MS) {
    const promise = transport.request('/transactions/deposit/gift', {}, 'get').then((res) => res.data as GiftDepositInfo);
    giftInfoLoad = { at: Date.now(), promise };
    promise.catch(() => {
      giftInfoLoad = null;
    });
  }

  return giftInfoLoad.promise;
};

const getPlayerDepositGifts = async (): Promise<PlayerDepositGifts> => {
  if (!playerGiftsLoad || Date.now() - playerGiftsLoad.at > GIFT_DATA_TTL_MS) {
    const promise = transport.request('/transactions/deposit/gift/mine', {}, 'get').then((res) => res.data as PlayerDepositGifts);
    playerGiftsLoad = { at: Date.now(), promise };
    promise.catch(() => {
      playerGiftsLoad = null;
    });
  }

  return playerGiftsLoad.promise;
};

// Starts both loads without waiting (right after sign-in).
const prefetchGiftDeposit = () => {
  getGiftDepositInfo().catch(() => {});
  getPlayerDepositGifts().catch(() => {});
};

// USDT straight to the player's own address (on-chain).
export interface ChainDepositNetwork {
  network: 'bsc' | 'tron';
  token: string;
  label: string;
  title: string;
  available: boolean;
  // Switched on but not set up yet: shown, without an address.
  coming_soon?: boolean;
  confirmations: number | null;
}

export interface ChainDepositOptions {
  min_usdt: number;
  networks: ChainDepositNetwork[];
}

export interface ChainDepositAddress {
  network: 'bsc' | 'tron';
  token: string;
  label: string;
  title: string;
  address: string;
  min_usdt: number;
  confirmations: number | null;
  // Below the minimum a payment may be lost (a provider's rule), not just wait.
  below_min_lost?: boolean;
}

const getChainDepositOptions = async (): Promise<ChainDepositOptions> =>
  transport.request('/transactions/deposit/chain', {}, 'get').then((res) => res.data);

const getChainDepositAddress = async (network: ChainDepositNetwork['network']): Promise<ChainDepositAddress> =>
  transport.request('/transactions/deposit/chain/address', { network }, 'post').then((res) => res.data);

const transactionsService = {
  getChainDepositOptions,
  getChainDepositAddress,
  createDepositInvoice,
  getGiftDepositInfo,
  getPlayerDepositGifts,
  prefetchGiftDeposit,
  getMarketGifts,
  getDepositQuote,
  createCryptoBotInvoice,
  connectWallet,
  createWalletDeposit,
  getHistory,
  withdraw,
  getWithdrawOptions,
};

export default transactionsService;
