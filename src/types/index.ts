export enum UserRole {
  User = 'user',
  Agent = 'agent',
  SuperAgent = 'superagent',
}

export interface User {
  id: number;
  name: string | null;
  email: string;
  token: string;
  balance: number;
  unclaimed_balance: number;
  role: UserRole;
  wallet: object;
}
