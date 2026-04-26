export enum UserRole {
  User = 'user',
  Agent = 'agent',
  Admin = 'admin',
  SuperAgent = 'superagent',
}

export interface User {
  id: number;
  name: string | null;
  email: string;
  photo_url: string;
  telegram_id?: number | null;
  rakeback: number;
  agency: number;
  balance: number;
  unclaimed_balance: number;
  role: UserRole;
  wallet: WalletInfo | null;
}

export interface WalletInfo {
  id?: number;
  address: string;
  chain: number;
  publicKey: string;
  walletStateInit: string;
}
