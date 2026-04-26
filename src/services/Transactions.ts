import ServiceTransport from './Transport';

export interface TransactionDto {
  type: string;
  amount: number;
  reason: string;
  createdAt: string;
  executed_at: string | null;
}

export interface DepositInvoiceResponse {
  invoiceUrl: string;
  payload: string;
  amount: number;
  currency: string;
}

const transport = new ServiceTransport();

const createDepositInvoice = async (value: number): Promise<DepositInvoiceResponse> =>
  transport.request('/transactions/deposit', { value }, 'post').then((res) => res.data);

const connectWallet = async (payload: object): Promise<unknown> =>
  transport.request('/transactions/connect_wallet', payload, 'post').then((res) => res.data);

const getHistory = async (): Promise<TransactionDto[]> =>
  transport.request('/transactions/history', {}, 'get').then((res) => res.data);

const transfer = async (value: number, target: number): Promise<unknown> =>
  transport.request('/transactions/transfer', { value, target }, 'post').then((res) => res.data);

const withdraw = async (value: number): Promise<unknown> =>
  transport.request('/transactions/withdraw', { value }, 'post').then((res) => res.data);

const transactionsService = {
  createDepositInvoice,
  connectWallet,
  getHistory,
  transfer,
  withdraw,
};

export default transactionsService;
