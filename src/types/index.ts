export interface User {
  id: number;
  name: string | null;
  email: string;
  token: string;
  balance: number;
  wallet: object;
}
