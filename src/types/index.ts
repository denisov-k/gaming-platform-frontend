export interface User {
  id: number;
  name: string | null;
  email: string;
  token: string;
  rakeback: number;
  agency: number;
  role: string;
  balance: number;
  wallet: object;
}
