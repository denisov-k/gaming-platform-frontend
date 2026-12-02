import { useEffect, useSyncExternalStore } from 'react';
import TransactionsService from '@/services/Transactions';
import type { FirstDepositBonus } from '@/services/Transactions';

// The first deposit bonus, while the player can still get it (null: none, or
// not known yet). One value for the whole app: the mark on the wallet tab,
// the game's offer and the deposit form read the same thing, and whoever
// learns that it changed (a deposit came in) asks for it again.
let bonus: FirstDepositBonus | null = null;
let loadedFor: number | null = null;
const listeners = new Set<() => void>();

function set(next: FirstDepositBonus | null) {
  bonus = next?.available ? next : null;
  listeners.forEach((listener) => listener());
}

export function refreshDepositBonus(): Promise<void> {
  // Any amount: only whether the bonus is on offer, and its terms, are used.
  return TransactionsService.getDepositQuote(1)
    .then((quote) => set(quote.first_deposit_bonus ?? null))
    .catch(() => undefined);
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

// userId: the signed-in player (the offer is theirs); null while signed out.
export function useDepositBonus(userId: number | null | undefined) {
  const value = useSyncExternalStore(subscribe, () => bonus, () => null);

  useEffect(() => {
    if (!userId) {
      loadedFor = null;
      set(null);
      return;
    }
    if (loadedFor === userId) return;
    loadedFor = userId;
    void refreshDepositBonus();
  }, [userId]);

  return value;
}
