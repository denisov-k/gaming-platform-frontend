import type { User } from '@/types';
import { UserRole } from '@/types';
import { z } from 'zod';

const walletSchema = z.object({
  id: z.number().optional(),
  address: z.string(),
  chain: z.number(),
  publicKey: z.string(),
  walletStateInit: z.string(),
});

const userSchema = z.object({
  id: z.number(),
  name: z.string().nullable().optional().default(null),
  email: z.string().nullable().optional().default(null),
  photo_url: z.string().nullable().optional().default(null),
  telegram_id: z.union([z.number(), z.string()]).nullable().optional(),
  rakeback: z.unknown().optional().default(0),
  agency: z.unknown().optional().default(0),
  balance: z.unknown().optional().default(0),
  unclaimed_balance: z.unknown().optional().default(0),
  role: z.nativeEnum(UserRole).optional().default(UserRole.User),
  wallet: walletSchema.nullable().optional().default(null),
});

const gameSchema = z.object({
  id: z.number(),
  name: z.string(),
  description: z.string().optional().default(''),
  preview: z.string().optional().default(''),
});

function toNumber(value: unknown, fallback = 0): number {
  const nextValue = Number(value);

  return Number.isFinite(nextValue) ? nextValue : fallback;
}

export function normalizeUser(user: unknown): User | null {
  if (!user) {
    return null;
  }

  const parsedUser = userSchema.parse(user);

  return {
    ...parsedUser,
    telegram_id: parsedUser.telegram_id == null ? null : toNumber(parsedUser.telegram_id, 0),
    rakeback: toNumber(parsedUser.rakeback),
    agency: toNumber(parsedUser.agency),
    balance: toNumber(parsedUser.balance),
    unclaimed_balance: toNumber(parsedUser.unclaimed_balance),
    wallet: parsedUser.wallet ?? null,
  };
}

export function normalizeMoneyValue(value: unknown, fallback = 0): number {
  return toNumber(value, fallback);
}

export function normalizeGames(value: unknown) {
  return z.array(gameSchema).parse(value);
}
