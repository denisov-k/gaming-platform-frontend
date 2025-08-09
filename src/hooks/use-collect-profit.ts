import { useCallback, useState } from 'react';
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
  const { collect } = useReferals();
  const [loading, setLoading] = useState(false);

  const handleCollect = useCallback(async () => {
    if (loading) return;
    setLoading(true);
    try {
      await collect();
      options?.onSuccess?.();
    } catch (err) {
      if (!options?.silent) console.error('collect error', err);
      options?.onError?.(err);
    } finally {
      setLoading(false);
    }
  }, [collect, loading, options]);

  return { handleCollect, loading } as const;
};

export default useCollectProfit;
