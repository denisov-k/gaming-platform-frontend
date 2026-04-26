import ServiceTransport from './Transport';

export interface TransactionDto {
  id: number;
  type: string;
  amount: number;
  reason: string;
  status: 'pending' | 'completed' | 'rejected';
  reason_data?: {
    payout_address?: string | null;
    request_id?: number;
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
  updatedAt: string;
  methods: {
    stars: {
      amount: number;
      currency: string;
    };
    wallet: {
      amount: number;
      currency: string;
    };
    cryptobot: Record<string, {
      amount: number;
      currency: string;
    }>;
  };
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
}

export interface WalletConnectPayload {
  address: string;
  chain: number;
  publicKey: string;
  walletStateInit: string;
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

const transfer = async (value: number, target: number): Promise<unknown> =>
  transport.request('/transactions/transfer', { value, target }, 'post').then((res) => res.data);

const withdraw = async (value: number, address: string): Promise<unknown> =>
  transport.request('/transactions/withdraw', { value, address }, 'post').then((res) => res.data);

const transactionsService = {
  createDepositInvoice,
  getDepositQuote,
  createCryptoBotInvoice,
  connectWallet,
  createWalletDeposit,
  getHistory,
  transfer,
  withdraw,
};

export default transactionsService;
