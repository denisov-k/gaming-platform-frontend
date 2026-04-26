import type { User } from '@/types';

function toNumber(value: unknown, fallback = 0): number {
  const nextValue = Number(value);

  return Number.isFinite(nextValue) ? nextValue : fallback;
}

export function normalizeUser(user: User | null): User | null {
  if (!user) {
    return null;
  }

  return {
    ...user,
    rakeback: toNumber(user.rakeback),
    agency: toNumber(user.agency),
    balance: toNumber(user.balance),
    unclaimed_balance: toNumber(user.unclaimed_balance),
    wallet: user.wallet ?? null,
  };
}

export function normalizeMoneyValue(value: unknown, fallback = 0): number {
  return toNumber(value, fallback);
}
