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

export const useCollectProfit = (options?: UseCollectProfitOptions) => {
  const { collect, getReferralsInfo } = useReferals();
  const [loading, setLoading] = useState(false);
  const [info, setInfo] = useState<unknown>(null);
  const [infoLoading, setInfoLoading] = useState(false);

  const refreshInfo = useCallback(async () => {
    setInfoLoading(true);
    try {
      const res = await getReferralsInfo();
      const data = (res as any)?.data ?? res; // eslint-disable-line @typescript-eslint/no-explicit-any
      setInfo(data);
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
