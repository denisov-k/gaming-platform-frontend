import { useCallback, useEffect, useState } from 'react';
import useReferals from '@/hooks/use-refs';

/**
 * useCollectProfit
 * Unified hook encapsulating collect action logic with loading state & callbacks.
 * Returns a stable handleCollect function and loading boolean.
 */
export interface UseCollectProfitOptions {
  onSuccess?: () => void;
  onError?: (err: unknown) => void;
  /** When true, suppress console error logging */
  silent?: boolean;
}

export interface ReferralsInfo {
  uncollectedTotal: number;
  lastCollection: string; // ISO or formatted date string from backend
  [key: string]: unknown; // allow forward compatibility
}

export const useCollectProfit = (options?: UseCollectProfitOptions) => {
  const { collect, getReferralsInfo } = useReferals();
  const [loading, setLoading] = useState(false);
  const [info, setInfo] = useState<ReferralsInfo | null>(null);
  const [infoLoading, setInfoLoading] = useState(false);

  const refreshInfo = useCallback(async () => {
    setInfoLoading(true);
    try {
      const res = await getReferralsInfo();
      // Accept AxiosResponse-like or plain object without using any
      type WithData = { data?: unknown };
      const raw: unknown = typeof res === 'object' && res !== null && 'data' in (res as WithData) ? (res as WithData).data : res;
      if (raw && typeof raw === 'object') {
        const maybe = raw as Record<string, unknown>;
        const shaped: ReferralsInfo = {
          uncollectedTotal: typeof maybe.uncollectedTotal === 'number' ? maybe.uncollectedTotal : Number(maybe.uncollectedTotal ?? 0),
          lastCollection: typeof maybe.lastCollection === 'string' ? maybe.lastCollection : String(maybe.lastCollection ?? ''),
          ...maybe,
        };
        setInfo(shaped);
      } else setInfo(null);
    } catch (err) {
      if (!options?.silent) console.error('referrals info error', err);
    } finally {
      setInfoLoading(false);
    }
  }, [getReferralsInfo, options]);

  useEffect(() => {
    refreshInfo();
  }, [refreshInfo]);

  const handleCollect = useCallback(async () => {
    if (loading) return;
    setLoading(true);
    try {
      await collect();
      await refreshInfo();
      options?.onSuccess?.();
    } catch (err) {
      if (!options?.silent) console.error('collect error', err);
      options?.onError?.(err);
    } finally {
      setLoading(false);
    }
  }, [collect, refreshInfo, loading, options]);

  return { handleCollect, loading, info, infoLoading, refreshInfo } as const;
};

export default useCollectProfit;
