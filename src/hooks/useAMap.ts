import { useState } from 'react';
import { AMapService } from '../services/amap';

export function useAMap() {
  const [isInitialized, setIsInitialized] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const init = async (apiKey: string, securityCode: string) => {
    setIsLoading(true);
    setError(null);

    try {
      await AMapService.getInstance().init(apiKey, securityCode);
      setIsInitialized(true);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to initialize AMap');
    } finally {
      setIsLoading(false);
    }
  };

  return {
    isInitialized,
    isLoading,
    error,
    init
  };
}