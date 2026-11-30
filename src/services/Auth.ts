import ServiceTransport from './Transport';
import type { User } from '@/types';
import { normalizeUser } from './normalizers';

const transport = new ServiceTransport();

export interface SignInPayload {
  email: string;
  password: string;
}

export interface SignUpPayload {
  email: string;
  password: string;
  name?: string;
  referrerId?: string;
  referrerLinkId?: string;
}

export interface TelegramAuthPayload {
  tgData: string;
}

export interface BalancePayload {
  balance: number;
  unclaimed_balance: number;
}

const normalizeBalancePayload = (value: unknown): BalancePayload | null => {
  if (!value || typeof value !== 'object') {
    return null;
  }

  const record = value as Record<string, unknown>;

  return {
    balance: Number(record.balance ?? 0),
    unclaimed_balance: Number(record.unclaimed_balance ?? 0),
  };
};

const identify = async (): Promise<User | null> =>
  transport.request('/auth/identify').then((res) => normalizeUser(res.data ?? null));

const refreshBalance = async (): Promise<BalancePayload | null> =>
  transport.request('/auth/balance').then((res) => normalizeBalancePayload(res.data));

const signIn = async (payload: SignInPayload): Promise<User> =>
  transport.request('/auth/sign_in', payload, 'post').then((res) => normalizeUser(res.data) as User);

const signUp = async (payload: SignUpPayload): Promise<User> =>
  transport.request('/auth/sign_up', payload, 'post').then((res) => normalizeUser(res.data) as User);

const telegramAuth = async (payload: TelegramAuthPayload): Promise<User> =>
  transport.request('/auth/telegram', payload, 'post').then((res) => normalizeUser(res.data) as User);

// Brings the name, photo and @username of a signed-in Telegram user up to date.
// True when something changed.
const telegramProfile = async (payload: TelegramAuthPayload): Promise<boolean> =>
  transport.request('/auth/telegram/profile', payload, 'post').then((res) => Boolean(res.data?.updated));

const signOut = async (): Promise<void> => {
  await transport.request('/auth/sign_out', {}, 'post');
};

// The interface language: the bot writes to the player in it.
const setLanguage = async (language: string): Promise<void> => {
  await transport.request('/auth/language', { language }, 'post');
};

const authService = {
  identify,
  refreshBalance,
  signIn,
  signUp,
  telegramAuth,
  telegramProfile,
  signOut,
  setLanguage,
};

export default authService;
