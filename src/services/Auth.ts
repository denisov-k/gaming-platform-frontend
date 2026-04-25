import ServiceTransport from './Transport';
import type { User } from '@/types';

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

export interface PasswordResetPayload {
  email: string;
}

const identify = async (): Promise<User | null> =>
  transport.request('/auth/identify').then((res) => res.data ?? null);

const signIn = async (payload: SignInPayload): Promise<User> =>
  transport.request('/auth/sign_in', payload, 'post').then((res) => res.data);

const signUp = async (payload: SignUpPayload): Promise<User> =>
  transport.request('/auth/sign_up', payload, 'post').then((res) => res.data);

const telegramAuth = async (payload: TelegramAuthPayload): Promise<User> =>
  transport.request('/auth/telegram', payload, 'post').then((res) => res.data);

const signOut = async (): Promise<void> => {
  await transport.request('/auth/sign_out', {}, 'post');
};

const passwordReset = async (payload: PasswordResetPayload): Promise<void> => {
  await transport.request('/auth/reset', payload, 'post');
};

const authService = {
  identify,
  signIn,
  signUp,
  telegramAuth,
  signOut,
  passwordReset,
};

export default authService;
